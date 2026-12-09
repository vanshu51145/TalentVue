import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { apiFetch } from "../utils/api";

// A device check is trusted for half a day; after that the user
// runs the check again before entering the interview room
const DEVICE_CHECK_TTL_MS =
  12 * 60 * 60 * 1000;

const hasAudibleAudio = async (
  audioBlob
) => {
  try {
    const AudioContextClass =
      window.AudioContext ||
      window.webkitAudioContext;

    if (!AudioContextClass) {
      return true;
    }

    const audioContext =
      new AudioContextClass();

    try {
      const arrayBuffer =
        await audioBlob.arrayBuffer();

      const decoded =
        await audioContext.decodeAudioData(
          arrayBuffer
        );

      const channel =
        decoded.getChannelData(0);

      let sum = 0;
      let samples = 0;

      for (
        let index = 0;
        index < channel.length;
        index += 64
      ) {
        const value =
          channel[index];

        sum += value * value;
        samples += 1;
      }

      const rms = samples
        ? Math.sqrt(sum / samples)
        : 0;

      return rms > 0.01;
    } finally {
      await audioContext.close();
    }
  } catch (error) {
    console.error(error);

    return true;
  }
};

const buildEmptyReport = (
  answers,
  summary
) => ({
  overall: 0,
  technical: 0,
  communication: 0,
  project: 0,
  completion: 0,
  summary,
  strengths: [],
  improvements: [
    "Provide a typed answer or speak a real response before submitting.",
  ],
  recommendations: [
    "Provide a typed answer or speak a real response before submitting.",
  ],
  questions: answers.map((answer) => ({
    questionId: answer.questionId,
    score: 0,
    status: answer.skipped
      ? "Skipped"
      : "Poor",
    feedback: answer.skipped
      ? "This question was skipped."
      : "No usable answer was provided. A recording without speech content cannot earn a score.",
    strengths: [],
    improvements: [],
  })),
  generatedAt: new Date().toISOString(),
});

function InterviewRoom({ user, setActivePage }) {
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const audioURLRef = useRef("");
  const discardRecordingRef = useRef(false);
  const answersRef = useRef([]);
  const questionsRef = useRef([]);
  const adaptiveFollowupsRef = useRef(0);
  const finishingRef = useRef(false);

  const [setup, setSetup] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [questionsLoading, setQuestionsLoading] =
    useState(true);

  const [currentQuestionIndex, setCurrentQuestionIndex] =
    useState(0);

  const [answerText, setAnswerText] = useState("");
  const [answers, setAnswers] = useState([]);

  const [isRecording, setIsRecording] = useState(false);

  const [isFinalizingAudio, setIsFinalizingAudio] =
    useState(false);

  const [recordingSeconds, setRecordingSeconds] =
    useState(0);

  const [audioURL, setAudioURL] = useState("");
  const [audioBlob, setAudioBlob] = useState(null);

  const [microphoneStatus, setMicrophoneStatus] =
    useState("idle");

  const [error, setError] = useState("");

  const [isTranscribing, setIsTranscribing] =
    useState(false);

  const [isGeneratingReport, setIsGeneratingReport] =
    useState(false);

  const [isGeneratingFollowup, setIsGeneratingFollowup] =
    useState(false);

  const [adaptiveFollowupsGenerated, setAdaptiveFollowupsGenerated] =
    useState(0);

  const [sessionSeconds, setSessionSeconds] =
    useState(0);

  const [interviewStarted, setInterviewStarted] =
    useState(false);

  const pendingKey =
    `talentVuePendingInterview_${user?.id}`;

  const sessionKey =
    `talentVueActiveInterview_${user?.id}`;

  const deviceCheckKey =
    `talentVueDeviceCheck_${user?.id}`;

  const [deviceCheckBlocked, setDeviceCheckBlocked] =
    useState(false);

  const [recoveryConflict, setRecoveryConflict] =
    useState(false);

  // Timer state mirror for snapshot writes (avoids stale closures)
  const sessionSecondsRef = useRef(0);

  // Keep latest answers
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    sessionSecondsRef.current = sessionSeconds;
  }, [sessionSeconds]);

  // Stop microphone stream
  const stopMediaStream = useCallback(() => {
    if (!streamRef.current) return;

    streamRef.current
      .getTracks()
      .forEach((track) => {
        track.stop();
      });

    streamRef.current = null;
  }, []);

  // Remove old recording
  const clearAudio = useCallback(() => {
    if (audioURLRef.current) {
      URL.revokeObjectURL(
        audioURLRef.current
      );

      audioURLRef.current = "";
    }

    setAudioURL("");
    setAudioBlob(null);
    setRecordingSeconds(0);
  }, []);

  const loadQuestions = useCallback(
    async (setupData, isActive = () => true) => {
      if (!setupData) return null;

      setQuestionsLoading(true);
      setError("");
      setQuestions([]);
      questionsRef.current = [];
      setAdaptiveFollowupsGenerated(0);
      adaptiveFollowupsRef.current = 0;
      setCurrentQuestionIndex(0);
      setAnswerText("");
      setAnswers([]);
      answersRef.current = [];
      setInterviewStarted(false);
      setIsRecording(false);
      setIsFinalizingAudio(false);
      setMicrophoneStatus("idle");
      clearAudio();

      try {
        const { ok, data } =
          await apiFetch(
            "/api/interviews/generate-questions",
            {
              method: "POST",
              body: { setup: setupData },
            }
          );

        if (!isActive()) {
          return null;
        }

        if (
          !ok ||
          !Array.isArray(data?.questions) ||
          data.questions.length === 0
        ) {
          setError(
            data?.message ||
              "AI could not generate interview questions. Please try again."
          );

          return null;
        }

        const generatedQuestions =
          data.questions
            .map((question, index) => ({
              id:
                Number(question?.id) ||
                index + 1,
              category: String(
                question?.category || "General"
              ),
              question: String(
                question?.question || ""
              ).trim(),
              hint: String(
                question?.hint || ""
              ).trim(),
            }))
            .filter((question) =>
              Boolean(question.question)
            );

        if (!generatedQuestions.length) {
          setError(
            "AI could not generate interview questions. Please try again."
          );

          return null;
        }

        setQuestions(generatedQuestions);
        questionsRef.current =
          generatedQuestions;

        return generatedQuestions;
      } catch (error) {
        console.error(error);

        if (isActive()) {
          setError(
            "Unable to generate interview questions. Please try again."
          );
        }

        return null;
      } finally {
        if (isActive()) {
          setQuestionsLoading(false);
        }
      }
    },
    [clearAudio]
  );

  // Load interview setup, enforce the device-check gate and
  // recover an in-progress snapshot (never auto-restores
  // data that belongs to a different session)
  useEffect(() => {
    let cancelled = false;

    const loadSetup = async () => {
      if (!user?.id) return;

      finishingRef.current = false;

      const savedSetup =
        localStorage.getItem(pendingKey);

      if (!savedSetup) {
        setQuestionsLoading(false);

        setError(
          "Interview setup was not found. Please configure your interview first."
        );

        return;
      }

      let parsedSetup = null;

      try {
        parsedSetup =
          JSON.parse(savedSetup);
      } catch (error) {
        console.error(error);

        setQuestionsLoading(false);

        setError(
          "Unable to load interview setup."
        );

        return;
      }

      setSetup(parsedSetup);

      setCurrentQuestionIndex(0);

      setAnswerText("");

      setAnswers([]);

      answersRef.current = [];

      clearAudio();

      setIsRecording(false);
      setIsFinalizingAudio(false);

      setMicrophoneStatus("idle");

      setError("");

      setRecoveryConflict(false);

      const fullSessionSeconds =
        Number(
          parsedSetup?.duration || 20
        ) * 60;

      const pendingSessionId =
        parsedSetup?.sessionId;

      // ------------------------------------------------
      // DEVICE CHECK GATE
      // ------------------------------------------------
      let deviceCheck = null;

      try {
        const rawDeviceCheck =
          localStorage.getItem(deviceCheckKey);

        if (rawDeviceCheck) {
          deviceCheck =
            JSON.parse(rawDeviceCheck);
        }
      } catch {
        deviceCheck = null;
      }

      const checkedAtTime =
        deviceCheck?.checkedAt
          ? Date.parse(deviceCheck.checkedAt)
          : NaN;

      const deviceCheckValid =
        Boolean(deviceCheck) &&
        pendingSessionId !== undefined &&
        String(deviceCheck.sessionId) ===
          String(pendingSessionId) &&
        deviceCheck.microphone === "ready" &&
        !Number.isNaN(checkedAtTime) &&
        Date.now() - checkedAtTime <
          DEVICE_CHECK_TTL_MS;

      if (!deviceCheckValid) {
        setQuestionsLoading(false);

        setDeviceCheckBlocked(true);

        return;
      }

      setDeviceCheckBlocked(false);

      const generatedQuestions =
        await loadQuestions(
          parsedSetup,
          () => !cancelled
        );

      if (
        !generatedQuestions ||
        cancelled
      ) {
        return;
      }

      // ------------------------------------------------
      // IN-PROGRESS SNAPSHOT RECOVERY
      // ------------------------------------------------
      let snapshot = null;

      try {
        const rawSnapshot =
          localStorage.getItem(sessionKey);

        if (rawSnapshot) {
          snapshot =
            JSON.parse(rawSnapshot);
        }
      } catch {
        snapshot = null;
      }

      const hasSnapshot =
        snapshot &&
        snapshot.status ===
          "in_progress" &&
        snapshot.sessionId !==
          undefined &&
        Array.isArray(snapshot.answers);

      const snapshotMatches =
        hasSnapshot &&
        String(snapshot.sessionId) ===
          String(pendingSessionId);

      if (snapshotMatches) {
        const restoredAnswers =
          snapshot.answers;

        const restoredQuestions =
          Array.isArray(
            snapshot.questions
          ) && snapshot.questions.length
            ? snapshot.questions
            : generatedQuestions;

        setQuestions(
          restoredQuestions
        );

        questionsRef.current =
          restoredQuestions;

        const restoredFollowUps =
          Math.min(
            2,
            Math.max(
              0,
              Number.isInteger(
                snapshot.adaptiveFollowupsGenerated
              )
                ? snapshot.adaptiveFollowupsGenerated
                : 0
            )
          );

        adaptiveFollowupsRef.current =
          restoredFollowUps;

        setAdaptiveFollowupsGenerated(
          restoredFollowUps
        );

        const restoredIndex = Math.min(
          Math.max(
            Number.isInteger(
              snapshot.currentQuestionIndex
            )
              ? snapshot.currentQuestionIndex
              : 0,
            0
          ),
          Math.max(
            0,
            restoredQuestions.length - 1
          )
        );

        const restoredSeconds = Number(
          snapshot.sessionSecondsLeft
        );

        setAnswers(restoredAnswers);

        answersRef.current = [
          ...restoredAnswers,
        ];

        setCurrentQuestionIndex(
          restoredIndex
        );

        setSessionSeconds(
          Number.isFinite(
            restoredSeconds
          ) &&
            restoredSeconds > 0
            ? restoredSeconds
            : fullSessionSeconds
        );

        setInterviewStarted(true);

        return;
      }

      if (hasSnapshot) {
        setRecoveryConflict(true);

        return;
      }

      setSessionSeconds(
        fullSessionSeconds
      );

      setInterviewStarted(true);
    };

    loadSetup();

    return () => {
      cancelled = true;
    };
  }, [
    user?.id,
    pendingKey,
    sessionKey,
    deviceCheckKey,
    clearAudio,
    loadQuestions,
  ]);

  // Finish interview
  const finishInterview = useCallback(
    async (finalAnswers) => {
      if (finishingRef.current) {
        return;
      }

      finishingRef.current = true;

      const completedAnswers =
        finalAnswers ??
        answersRef.current;

      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !==
          "inactive"
      ) {
        discardRecordingRef.current =
          true;

        try {
          mediaRecorderRef.current.stop();
        } catch (error) {
          console.error(error);
        }
      }

      stopMediaStream();

      setIsRecording(false);
      setIsFinalizingAudio(false);

      const completedInterview = {
        sessionId:
          setup?.sessionId ||
          Date.now(),

        setup,

        answers:
          completedAnswers,

        totalQuestions:
          questionsRef.current.length,

        answeredQuestions:
          completedAnswers.filter(
            (answer) =>
              !answer.skipped
          ).length,

        skippedQuestions:
          completedAnswers.filter(
            (answer) =>
              answer.skipped
          ).length,

        completedAt:
          new Date().toISOString(),

        status: "completed",
      };

      const substantiveAnswers =
        completedAnswers.filter(
          (answer) =>
            !answer.skipped &&
            String(
              answer.answer || ""
            )
              .trim()
              .split(/\s+/)
              .filter(Boolean).length >=
              3
        );

      let aiScore = null;

      if (
        substantiveAnswers.length
      ) {
        setIsGeneratingReport(true);

        try {
          const { ok, data } =
            await apiFetch(
              "/api/interviews/generate-report",
              {
                method: "POST",
                body: {
                  setup:
                    completedInterview.setup,
                  answers:
                    completedInterview.answers,
                },
              }
            );

          if (
            ok &&
            data &&
            data.report
          ) {
            aiScore = data.report;
          }
        } catch (error) {
          console.error(
            "AI REPORT ERROR:",
            error
          );
        } finally {
          setIsGeneratingReport(false);
        }
      }

      if (!aiScore) {
        aiScore = buildEmptyReport(
          completedAnswers,
          substantiveAnswers.length
            ? "AI report could not be generated for this run. Answers were scored as zero."
            : "No substantive answers were provided. Recordings without speech content are scored as zero."
        );
      }

      completedInterview.aiScore =
        aiScore;

      completedInterview.aiScoredAt =
        aiScore.generatedAt ||
        new Date().toISOString();

      setInterviewStarted(false);

      // Latest report
      localStorage.setItem(
        `talentVueCompletedInterview_${user.id}`,
        JSON.stringify(
          completedInterview
        )
      );

      // Save history
      const historyKey =
        `talentVueInterviewHistory_${user.id}`;

      let previousHistory = [];

      try {
        previousHistory =
          JSON.parse(
            localStorage.getItem(
              historyKey
            )
          ) || [];

        if (
          !Array.isArray(
            previousHistory
          )
        ) {
          previousHistory = [];
        }
      } catch {
        previousHistory = [];
      }

      const alreadyExists =
        previousHistory.some(
          (item) =>
            String(
              item.sessionId
            ) ===
            String(
              completedInterview.sessionId
            )
        );

      if (!alreadyExists) {
        const updatedHistory = [
          ...previousHistory,
          completedInterview,
        ];

        localStorage.setItem(
          historyKey,
          JSON.stringify(
            updatedHistory
          )
        );
      }

      // Persist to backend (honest logging, local data already saved first)
      const persistInterview =
        async () => {
          try {
            const { ok, data } =
              await apiFetch(
                "/api/interviews",
                {
                  method: "POST",
                  body: {
                    sessionId:
                      completedInterview.sessionId,
                    setup: completedInterview.setup,
                    answers:
                      completedInterview.answers,
                    totalQuestions:
                      completedInterview.totalQuestions,
                    answeredQuestions:
                      completedInterview.answeredQuestions,
                    skippedQuestions:
                      completedInterview.skippedQuestions,
                    completedAt:
                      completedInterview.completedAt,
                    status:
                      completedInterview.status,
                    aiScore:
                      completedInterview.aiScore,
                    aiScoredAt:
                      completedInterview.aiScoredAt,
                  },
                }
              );

            if (!ok) {
              console.error(
                "INTERVIEW SAVE REJECTED:",
                data.message
              );
            }
          } catch (error) {
            console.error(
              "INTERVIEW SAVE ERROR:",
              error
            );
          }
        };

      persistInterview();

      localStorage.removeItem(
        sessionKey
      );

      localStorage.removeItem(
        pendingKey
      );

      clearAudio();

      setActivePage(
        "Interview Result"
      );
    },
    [
      setup,
      user?.id,
      sessionKey,
      pendingKey,
      setActivePage,
      stopMediaStream,
      clearAudio,
    ]
  );

  // Overall interview timer
  useEffect(() => {
    if (!interviewStarted) return;

    const timer = setInterval(() => {
      setSessionSeconds(
        (previous) => {
          if (previous <= 1) {
            clearInterval(timer);

            setTimeout(() => {
              finishInterview(
                answersRef.current
              );
            }, 0);

            return 0;
          }

          return previous - 1;
        }
      );
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [
    interviewStarted,
    finishInterview,
  ]);

  // Recording timer
  useEffect(() => {
    if (!isRecording) return;

    const timer = setInterval(() => {
      setRecordingSeconds(
        (previous) =>
          previous + 1
      );
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [isRecording]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !==
          "inactive"
      ) {
        discardRecordingRef.current =
          true;

        try {
          mediaRecorderRef.current.stop();
        } catch (error) {
          console.error(error);
        }
      }

      stopMediaStream();

      if (
        audioURLRef.current
      ) {
        URL.revokeObjectURL(
          audioURLRef.current
        );

        audioURLRef.current = "";
      }
    };
  }, [stopMediaStream]);

  const currentQuestion =
    questions[
      currentQuestionIndex
    ];

  const progress = useMemo(() => {
    if (!questions.length) {
      return 0;
    }

    return Math.round(
      ((currentQuestionIndex + 1) /
        questions.length) *
        100
    );
  }, [
    currentQuestionIndex,
    questions.length,
  ]);

  // ---------------------------
  // START RECORDING
  // ---------------------------

  const startRecording =
    async () => {
      setError("");

      if (
        !navigator.mediaDevices ||
        !navigator.mediaDevices
          .getUserMedia
      ) {
        setError(
          "Microphone recording is not supported in this browser."
        );

        return;
      }

      if (
        typeof MediaRecorder ===
        "undefined"
      ) {
        setError(
          "Audio recording is not supported in this browser."
        );

        return;
      }

      if (
        isRecording ||
        isFinalizingAudio
      ) {
        return;
      }

      try {
        // Remove previous recording
        clearAudio();

        setMicrophoneStatus(
          "requesting"
        );

        discardRecordingRef.current =
          false;

        const stream =
          await navigator.mediaDevices.getUserMedia(
            {
              audio: {
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true,
              },
            }
          );

        streamRef.current = stream;

        // Check microphone track
        const audioTracks =
          stream.getAudioTracks();

        if (
          audioTracks.length === 0
        ) {
          setError(
            "No microphone audio track was found."
          );

          setMicrophoneStatus(
            "denied"
          );

          stopMediaStream();

          return;
        }

        const audioTrack =
          audioTracks[0];

        console.log(
          "Microphone name:",
          audioTrack.label
        );

        console.log(
          "Microphone enabled:",
          audioTrack.enabled
        );

        console.log(
          "Microphone muted:",
          audioTrack.muted
        );

        console.log(
          "Microphone settings:",
          audioTrack.getSettings?.()
        );

        let mimeType = "";

        if (
          MediaRecorder.isTypeSupported(
            "audio/webm;codecs=opus"
          )
        ) {
          mimeType =
            "audio/webm;codecs=opus";
        } else if (
          MediaRecorder.isTypeSupported(
            "audio/webm"
          )
        ) {
          mimeType =
            "audio/webm";
        }

        let recorder;

        if (mimeType) {
          recorder =
            new MediaRecorder(
              stream,
              {
                mimeType,

                audioBitsPerSecond:
                  128000,
              }
            );
        } else {
          recorder =
            new MediaRecorder(
              stream
            );
        }

        mediaRecorderRef.current =
          recorder;

        chunksRef.current = [];

        recorder.onstart = () => {
          console.log(
            "Recording started"
          );

          console.log(
            "Recorder MIME type:",
            recorder.mimeType
          );
        };

        recorder.ondataavailable =
          (event) => {
            console.log(
              "Audio chunk size:",
              event.data?.size
            );

            if (
              event.data &&
              event.data.size > 0
            ) {
              chunksRef.current.push(
                event.data
              );
            }
          };

        recorder.onerror =
          (event) => {
            console.error(
              "Recorder error:",
              event
            );

            setError(
              "An error occurred while recording audio."
            );

            setIsRecording(false);

            setIsFinalizingAudio(false);

            setMicrophoneStatus(
              "denied"
            );
          };

        recorder.onstop = () => {
          console.log(
            "Recording stopped"
          );

          console.log(
            "Audio chunks:",
            chunksRef.current.length
          );

          setIsRecording(false);

          if (
            discardRecordingRef.current
          ) {
            discardRecordingRef.current =
              false;

            chunksRef.current = [];

            setIsFinalizingAudio(false);

            setMicrophoneStatus(
              "idle"
            );

            stopMediaStream();

            return;
          }

          if (
            chunksRef.current.length ===
            0
          ) {
            setError(
              "No audio data was captured. Please check your microphone input."
            );

            setIsFinalizingAudio(false);

            setMicrophoneStatus(
              "idle"
            );

            stopMediaStream();

            return;
          }

          const blob =
            new Blob(
              chunksRef.current,
              {
                type:
                  recorder.mimeType ||
                  "audio/webm",
              }
            );

          console.log(
            "Final audio size:",
            blob.size,
            "bytes"
          );

          console.log(
            "Final audio type:",
            blob.type
          );

          if (blob.size === 0) {
            setError(
              "The recorded audio file is empty. Please check your microphone."
            );

            setIsFinalizingAudio(false);

            setMicrophoneStatus(
              "idle"
            );

            stopMediaStream();

            return;
          }

          if (
            audioURLRef.current
          ) {
            URL.revokeObjectURL(
              audioURLRef.current
            );
          }

          const url =
            URL.createObjectURL(
              blob
            );

          audioURLRef.current =
            url;

          setAudioBlob(blob);

          setAudioURL(url);

          setIsFinalizingAudio(false);

          setMicrophoneStatus(
            "ready"
          );

          chunksRef.current = [];

          stopMediaStream();
        };

        /*
          IMPORTANT:
          Browser creates audio chunks
          every 250 milliseconds.
        */
        recorder.start(250);

        setRecordingSeconds(0);

        setIsRecording(true);

        setIsFinalizingAudio(false);

        setMicrophoneStatus(
          "recording"
        );
      } catch (error) {
        console.error(
          "Microphone error:",
          error
        );

        stopMediaStream();

        setIsRecording(false);

        setIsFinalizingAudio(false);

        setMicrophoneStatus(
          "denied"
        );

        if (
          error?.name ===
          "NotAllowedError"
        ) {
          setError(
            "Microphone permission was denied. Please allow microphone access in your browser settings."
          );
        } else if (
          error?.name ===
          "NotFoundError"
        ) {
          setError(
            "No microphone was found on this device."
          );
        } else if (
          error?.name ===
          "NotReadableError"
        ) {
          setError(
            "Your microphone is being used by another application."
          );
        } else {
          setError(
            "The microphone could not be accessed."
          );
        }
      }
    };

  // ---------------------------
  // STOP RECORDING
  // ---------------------------

  const stopCurrentRecording = (
    discard = false
  ) => {
    const recorder =
      mediaRecorderRef.current;

    if (
      !recorder ||
      recorder.state ===
        "inactive"
    ) {
      return;
    }

    discardRecordingRef.current =
      discard;

    if (!discard) {
      setIsFinalizingAudio(true);

      setMicrophoneStatus(
        "processing"
      );
    }

    try {
      /*
        Force recorder to send
        remaining audio chunk.
      */
      if (
        recorder.state ===
        "recording"
      ) {
        recorder.requestData();
      }
    } catch (error) {
      console.log(
        "requestData skipped:",
        error
      );
    }

    try {
      recorder.stop();
    } catch (error) {
      console.error(error);
    }

    setIsRecording(false);

    if (discard) {
      setIsFinalizingAudio(false);

      setMicrophoneStatus(
        "idle"
      );
    }
  };

  const stopRecording = () => {
    stopCurrentRecording(false);
  };

  // Delete recording
  const deleteRecording = () => {
    if (isRecording) {
      stopCurrentRecording(true);
    }

    clearAudio();

    setIsFinalizingAudio(false);

    setMicrophoneStatus(
      "idle"
    );

    setError("");
  };

  // Save interview progress
  const saveInterviewProgress = (
    updatedAnswers,
    index
  ) => {
    const sessionData = {
      sessionId:
        setup?.sessionId,

      setup,

      currentQuestionIndex:
        index,

      questions:
        questionsRef.current,

      adaptiveFollowupsGenerated:
        adaptiveFollowupsRef.current,

      answers:
        updatedAnswers,

      sessionSecondsLeft:
        sessionSecondsRef.current,

      status: "in_progress",

      updatedAt:
        new Date().toISOString(),
    };

    if (
      sessionData.sessionId ===
      undefined
    ) {
      return;
    }

    localStorage.setItem(
      sessionKey,
      JSON.stringify(
        sessionData
      )
    );
  };

  // Latest progress mirror for the periodic snapshot interval
  const saveProgressRef = useRef(() => {});

  useEffect(() => {
    saveProgressRef.current = () =>
      saveInterviewProgress(
        answersRef.current,
        currentQuestionIndex
      );
  });

  // Snapshot remaining time roughly every 30 seconds
  useEffect(() => {
    if (!interviewStarted) return;

    const interval = setInterval(() => {
      saveProgressRef.current();
    }, 30000);

    return () => {
      clearInterval(interval);
    };
  }, [interviewStarted]);

  const maybeGenerateAdaptiveFollowup = async (
    answerData,
    updatedAnswers
  ) => {
    const answeredCount =
      updatedAnswers.filter(
        (answer) => !answer.skipped
      ).length;

    if (
      adaptiveFollowupsRef.current >= 2 ||
      answeredCount > 2
    ) {
      return;
    }

    setIsGeneratingFollowup(true);

    try {
      const { ok, data } =
        await apiFetch(
          "/api/interviews/generate-followup",
          {
            method: "POST",
            body: {
              setup,
              question:
                answerData.question,
              category:
                answerData.category,
              answer: answerData.answer,
              askedQuestions:
                questionsRef.current.map(
                  (item) => item.question
                ),
            },
          }
        );

      const followup =
        data && data.question;

      const followupText = String(
        followup && followup.question || ""
      ).trim();

      if (
        !ok ||
        followupText.length < 12 ||
        questionsRef.current.some(
          (item) =>
            item.question.toLowerCase() ===
            followupText.toLowerCase()
        )
      ) {
        return;
      }

      const nextId =
        Math.max(
          0,
          ...questionsRef.current.map(
            (item) =>
              Number(item.id) || 0
          )
        ) + 1;

      const followupQuestion = {
        id: nextId,
        category: String(
          followup.category ||
            answerData.category ||
            "General"
        ).trim(),
        question: followupText.slice(0, 320),
        hint: String(
          followup.hint || ""
        ).trim().slice(0, 260),
        adaptive: true,
      };

      const updatedQuestions = [
        ...questionsRef.current.slice(
          0,
          currentQuestionIndex + 1
        ),
        followupQuestion,
        ...questionsRef.current.slice(
          currentQuestionIndex + 1
        ),
      ];

      questionsRef.current =
        updatedQuestions;

      setQuestions(
        updatedQuestions
      );

      adaptiveFollowupsRef.current += 1;

      setAdaptiveFollowupsGenerated(
        adaptiveFollowupsRef.current
      );

      saveInterviewProgress(
        updatedAnswers,
        currentQuestionIndex
      );
    } catch (error) {
      console.error(
        "ADAPTIVE FOLLOWUP ERROR:",
        error
      );
    } finally {
      setIsGeneratingFollowup(
        false
      );
    }
  };

  // Go to next question
  const moveToNextQuestion = (
    updatedAnswers
  ) => {
    clearAudio();

    setIsFinalizingAudio(false);

    setMicrophoneStatus(
      "idle"
    );

    setAnswerText("");

    setError("");

    if (
      currentQuestionIndex <
      questionsRef.current.length - 1
    ) {
      setCurrentQuestionIndex(
        (previous) =>
          previous + 1
      );

      return;
    }

    finishInterview(
      updatedAnswers
    );
  };

  // Submit answer
  const submitAnswer = async () => {
    setError("");

    if (!currentQuestion) {
      setError(
        "Question could not be loaded."
      );

      return;
    }

    if (isRecording) {
      setError(
        "Please stop the recording before submitting your answer."
      );

      return;
    }

    if (isFinalizingAudio) {
      setError(
        "Your audio is still being prepared. Please wait a moment."
      );

      return;
    }

    if (isTranscribing) {
      return;
    }

    if (
      !answerText.trim() &&
      !audioBlob
    ) {
      setError(
        "Please type an answer or record your voice before submitting."
      );

      return;
    }

    let transcript = "";

    if (audioBlob) {
      setIsTranscribing(true);

      try {
        const audible =
          await hasAudibleAudio(
            audioBlob
          );

        if (!audible) {
          setError(
            "No speech was detected in your recording. Please record again or type your answer."
          );

          return;
        }

        const formData =
          new FormData();

        const extension =
          audioBlob.type.includes("mp4")
            ? "m4a"
            : audioBlob.type.includes("ogg")
              ? "ogg"
              : "webm";

        formData.append(
          "audio",
          audioBlob,
          `answer.${extension}`
        );

        const { ok, data } =
          await apiFetch(
            "/api/interviews/transcribe",
            {
              method: "POST",
              body: formData,
            }
          );

        if (!ok) {
          setError(
            data?.message ||
              "Unable to transcribe your recording. Please try again."
          );

          return;
        }

        transcript = String(
          data.text || ""
        ).trim();

        if (
          data.hasSpeech === false ||
          transcript
            .trim()
            .split(/\s+/)
            .filter(Boolean).length < 3
        ) {
          setError(
            "No clear speech was detected in your recording. Please record again or type your answer."
          );

          return;
        }
      } catch (error) {
        console.error(error);

        setError(
          "Unable to transcribe your recording. Please try again."
        );

        return;
      } finally {
        setIsTranscribing(false);
      }
    }

    const typedAnswer =
      answerText.trim();

    const answer = transcript
      ? typedAnswer
        ? `${typedAnswer}\n\nSpoken answer: ${transcript}`
        : transcript
      : typedAnswer;

    if (!answer) {
      setError(
        "No speech was detected in your recording. Please record again or type your answer."
      );

      return;
    }

    const answerData = {
      questionId:
        currentQuestion.id,

      question:
        currentQuestion.question,

      category:
        currentQuestion.category,

      answer,

      hasAudio:
        Boolean(audioBlob),

      recordingDuration:
        recordingSeconds,

      answeredAt:
        new Date().toISOString(),

      skipped: false,
    };

    const updatedAnswers = [
      ...answers,
      answerData,
    ];

    setAnswers(
      updatedAnswers
    );

    answersRef.current =
      updatedAnswers;

    saveInterviewProgress(
      updatedAnswers,
      currentQuestionIndex
    );

    await maybeGenerateAdaptiveFollowup(
      answerData,
      updatedAnswers
    );

    moveToNextQuestion(
      updatedAnswers
    );
  };

  // Skip question
  const skipQuestion = () => {
    if (!currentQuestion) {
      return;
    }

    if (isRecording) {
      stopCurrentRecording(true);
    }

    clearAudio();

    setIsFinalizingAudio(false);

    const skippedAnswer = {
      questionId:
        currentQuestion.id,

      question:
        currentQuestion.question,

      category:
        currentQuestion.category,

      answer: "",

      hasAudio: false,

      recordingDuration: 0,

      answeredAt:
        new Date().toISOString(),

      skipped: true,
    };

    const updatedAnswers = [
      ...answers,
      skippedAnswer,
    ];

    setAnswers(
      updatedAnswers
    );

    answersRef.current =
      updatedAnswers;

    saveInterviewProgress(
      updatedAnswers,
      currentQuestionIndex
    );

    moveToNextQuestion(
      updatedAnswers
    );
  };

  const retryQuestions = async () => {
    if (!setup) return;

    const generatedQuestions =
      await loadQuestions(setup);

    if (!generatedQuestions) {
      return;
    }

    setRecoveryConflict(false);

    setSessionSeconds(
      Number(setup.duration || 20) * 60
    );

    setInterviewStarted(true);
  };

  // Exit interview
  const handleExit = () => {
    const shouldExit =
      window.confirm(
        "Exit this interview? Your current progress may be incomplete."
      );

    if (!shouldExit) {
      return;
    }

    if (isRecording) {
      stopCurrentRecording(true);
    }

    stopMediaStream();

    clearAudio();

    setInterviewStarted(
      false
    );

    setIsFinalizingAudio(
      false
    );

    setActivePage(
      "Overview"
    );
  };

  // Device check gate failed (missing, stale,
  // or for a different session)
  if (deviceCheckBlocked) {
    return (
      <div className="flex min-h-[500px] items-center justify-center">

        <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 text-center shadow-sm sm:p-6">

          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 font-bold text-amber-500">
            !
          </div>

          <h2 className="mt-4 text-xl font-bold text-slate-900">
            Device Check Required
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {error ||
              "Complete the microphone, speaker and browser check for this interview before entering the room."}
          </p>

          <button
            onClick={() =>
              setActivePage(
                "Device Check"
              )
            }
            className="mt-4 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Run Device Check
          </button>

        </div>

      </div>
    );
  }

  // A saved snapshot belongs to a different interview
  // session — start fresh only on explicit confirmation
  if (recoveryConflict) {
    return (
      <div className="flex min-h-[500px] items-center justify-center">

        <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 text-center shadow-sm sm:p-6">

          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 font-bold text-red-500">
            !
          </div>

          <h2 className="mt-4 text-xl font-bold text-slate-900">
            Session Data Mismatch
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {error ||
              "A saved interview session on this device does not match your current interview setup. Nothing was restored. Restart the interview to begin a fresh session."}
          </p>

          <button
            onClick={() => {
              const confirmed =
                window.confirm(
                  "Discard the saved session and start a fresh interview?"
                );

              if (!confirmed) {
                return;
              }

              localStorage.removeItem(
                sessionKey
              );

              setRecoveryConflict(false);

              setAnswers([]);

              answersRef.current = [];

              setCurrentQuestionIndex(0);

              clearAudio();

              setSessionSeconds(
                Number(
                  setup?.duration || 20
                ) * 60
              );

              setInterviewStarted(true);
            }}
            className="mt-4 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Restart Interview
          </button>

        </div>

      </div>
    );
  }

  // Generating AI report
  if (isGeneratingReport) {
    return (
      <div className="flex min-h-[500px] items-center justify-center">

        <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 text-center shadow-sm sm:p-6">

          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600"></div>

          <h2 className="mt-4 text-xl font-bold text-slate-900">
            AI is grading your answers
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            This checks what you actually said. Silence and skipped answers score zero.
          </p>

        </div>

      </div>
    );
  }

  // No setup
  if (!setup) {
    return (
      <div className="flex min-h-[500px] items-center justify-center">

        <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 text-center shadow-sm sm:p-6">

          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 font-bold text-red-500">
            !
          </div>

          <h2 className="mt-4 text-xl font-bold text-slate-900">
            Interview unavailable
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {error ||
              "Please configure your interview first."}
          </p>

          <button
            onClick={() =>
              setActivePage(
                "Start Interview"
              )
            }
            className="mt-4 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Configure Interview
          </button>

        </div>

      </div>
    );
  }

  // Loading questions
  if (
    !questions.length ||
    !currentQuestion
  ) {
    return (
      <div className="flex min-h-[500px] items-center justify-center">

        <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 text-center shadow-sm sm:p-6">

          {error ? (
            <>
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 font-bold text-red-500">
                !
              </div>

              <h2 className="mt-4 text-xl font-bold text-slate-900">
                Interview questions unavailable
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                {error}
              </p>

              <button
                onClick={retryQuestions}
                className="mt-4 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                Try Again
              </button>

              <button
                onClick={() =>
                  setActivePage("Start Interview")
                }
                className="mt-3 w-full rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Reconfigure Interview
              </button>
            </>
          ) : (
            <>
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600"></div>

              <p className="mt-4 text-sm text-slate-500">
                AI is preparing your interview
                questions...
              </p>

              {questionsLoading && (
                <p className="mt-2 text-xs text-slate-500">
                  This can take a few seconds.
                </p>
              )}
            </>
          )}

        </div>

      </div>
    );
  }

  return (
    <div>

      {/* TOP INTERVIEW BAR */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">

          <div>

            <div className="flex flex-wrap items-center gap-2">

              <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-500">
                ● LIVE INTERVIEW
              </span>

              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
                {setup.interviewType}
              </span>

              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">
                {setup.difficulty}
              </span>

            </div>

            <h1 className="mt-3 text-xl font-bold text-slate-900 sm:text-2xl">
              {setup.targetRole}
            </h1>

            <p className="mt-1 text-xs text-slate-500">
              {setup.experienceLevel}
              {" • "}
              {questions.length}
              {" "}questions
            </p>

          </div>

          <div className="flex items-center gap-3">

            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center">

              <p className="text-[10px] uppercase tracking-wider text-slate-500">
                Time Left
              </p>

              <p className="mt-1 font-mono text-lg font-bold text-slate-900">
                {formatTime(
                  sessionSeconds
                )}
              </p>

            </div>

            <button
              onClick={handleExit}
              className="rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-500 transition hover:bg-red-50"
            >
              Exit
            </button>

          </div>

        </div>

        {/* PROGRESS */}
        <div className="border-t border-slate-100 px-4 py-3 sm:px-5">

          <div className="flex items-center justify-between text-xs">

            <span className="font-semibold text-slate-600">
              Question{" "}
              {currentQuestionIndex + 1}
              {" "}of{" "}
              {questions.length}
              {adaptiveFollowupsGenerated > 0 &&
                ` · ${adaptiveFollowupsGenerated} adaptive`}
            </span>

            <span className="font-bold text-indigo-600">
              {progress}%
            </span>

          </div>

          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">

            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-300"
              style={{
                width: `${progress}%`,
              }}
            ></div>

          </div>

        </div>

      </section>

      {/* ERROR */}
      {error && (
        <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-600">
          {error}
        </div>
      )}

      {/* MAIN ROOM */}
      <section className="mt-6 grid gap-5 xl:grid-cols-[1.4fr_0.6fr]">

        <div className="space-y-4">

          {/* QUESTION */}
          <div className="border border-slate-200 bg-white shadow-sm rounded-xl p-4 sm:p-5">

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

              <span className="w-fit rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600">
                {currentQuestion.category}
              </span>

              <span className="text-xs font-semibold text-slate-500">
                Take a moment to think
              </span>

            </div>

            <p className="mt-5 text-base font-semibold leading-7 text-slate-900 sm:text-lg">
              {currentQuestion.question}
            </p>

            {currentQuestion.hint && (
              <div className="mt-5 rounded-xl bg-slate-50 p-4">

                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Answer Focus
                </p>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {currentQuestion.hint}
                </p>

              </div>
            )}

          </div>

          {/* MICROPHONE */}
          <div className="border border-slate-200 bg-white shadow-sm rounded-xl p-4 sm:p-5">

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

              <div>

                <h2 className="font-bold text-slate-900">
                  Voice Answer
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Record your answer using your microphone.
                </p>

              </div>

              <MicrophoneBadge
                status={
                  microphoneStatus
                }
              />

            </div>

            <div
              className={`mt-5 rounded-xl border p-4 transition sm:p-5 ${
                isRecording
                  ? "border-red-200 bg-red-50"
                  : "border-slate-200 bg-slate-50"
              }`}
            >

              <div className="flex flex-col items-center text-center">

                <button
                  type="button"
                  disabled={
                    isFinalizingAudio ||
                    isTranscribing ||
                    isGeneratingFollowup
                  }
                  onClick={
                    isRecording
                      ? stopRecording
                      : startRecording
                  }
                  className={`flex h-16 w-16 items-center justify-center rounded-full text-sm font-bold text-white shadow-sm transition ${
                    isFinalizingAudio ||
                    isTranscribing ||
                    isGeneratingFollowup
                      ? "cursor-not-allowed bg-slate-400"
                      : isRecording
                      ? "animate-pulse bg-red-500 hover:bg-red-600"
                      : "bg-indigo-600 hover:bg-indigo-700"
                  }`}
                >
                  {isFinalizingAudio
                    ? "WAIT"
                    : isRecording
                    ? "STOP"
                    : "MIC"}
                </button>

                <h3 className="mt-4 font-bold text-slate-800">
                  {isRecording
                    ? "Recording..."
                    : isFinalizingAudio
                    ? "Preparing recording..."
                    : isTranscribing
                    ? "Transcribing your answer..."
                    : isGeneratingFollowup
                    ? "Preparing an adaptive follow-up..."
                    : audioURL
                    ? "Recording complete"
                    : "Start recording"}
                </h3>

                <p className="mt-2 font-mono text-xl font-bold text-slate-700">
                  {formatTime(
                    recordingSeconds
                  )}
                </p>

                {isRecording && (
                  <Waveform />
                )}

                {!isRecording &&
                  !audioURL &&
                  !isFinalizingAudio && (
                    <p className="mt-3 max-w-sm text-xs leading-5 text-slate-500">
                      Click MIC and allow microphone permission.
                      Speak clearly for at least 5 seconds.
                    </p>
                  )}

              </div>

              {/* PLAYBACK */}
              {audioURL &&
                !isRecording &&
                !isFinalizingAudio && (
                  <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">

                    <p className="mb-3 text-xs font-semibold text-slate-500">
                      Recorded Answer
                    </p>

                    <audio
                      key={audioURL}
                      controls
                      preload="metadata"
                      playsInline
                      src={audioURL}
                      className="w-full"
                      onLoadedMetadata={() => {
                        console.log(
                          "Audio loaded successfully"
                        );
                      }}
                      onCanPlay={() => {
                        console.log(
                          "Audio is ready to play"
                        );
                      }}
                      onError={(event) => {
                        console.error(
                          "Audio playback error:",
                          event
                        );

                        setError(
                          "The recording was created, but the browser could not play this audio."
                        );
                      }}
                    >
                      Your browser does not support audio playback.
                    </audio>

                    <div className="mt-3 flex flex-wrap gap-2">

                      <button
                        type="button"
                        onClick={
                          startRecording
                        }
                        className="rounded-lg border border-indigo-200 px-3 py-2 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-50"
                      >
                        Record Again
                      </button>

                      <button
                        type="button"
                        onClick={
                          deleteRecording
                        }
                        className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-50"
                      >
                        Delete Recording
                      </button>

                    </div>

                  </div>
                )}

            </div>

          </div>

          {/* TEXT ANSWER */}
          <div className="border border-slate-200 bg-white shadow-sm rounded-xl p-4 sm:p-5">

            <div className="flex items-center justify-between gap-4">

              <div>

                <h2 className="font-bold text-slate-900">
                  Answer Notes
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Optional during voice practice.
                </p>

              </div>

              <span className="text-xs text-slate-500">
                {answerText.length} characters
              </span>

            </div>

            <textarea
              value={answerText}
              onChange={(event) =>
                setAnswerText(
                  event.target.value
                )
              }
              rows="7"
              placeholder="Type your answer here, or use this area for key points..."
              className="mt-4 w-full resize-none rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm leading-6 text-slate-900 outline-none transition placeholder:text-slate-500 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
            ></textarea>

            <div className="mt-4 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">

              <button
                onClick={
                  skipQuestion
                }
                disabled={
                  isFinalizingAudio ||
                  isTranscribing ||
                  isGeneratingFollowup
                }
                className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Skip Question
              </button>

              <button
                onClick={
                  submitAnswer
                }
                disabled={
                  isFinalizingAudio ||
                  isTranscribing ||
                  isGeneratingFollowup
                }
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-300"
              >
                {isFinalizingAudio
                  ? "Preparing Audio..."
                  : isTranscribing
                  ? "Transcribing..."
                  : isGeneratingFollowup
                  ? "Adapting..."
                  : currentQuestionIndex ===
                    questions.length - 1
                  ? "Submit & Finish"
                  : "Submit & Next →"}
              </button>

            </div>

          </div>

        </div>

        {/* RIGHT SIDE */}
        <aside className="xl:sticky xl:top-[95px] xl:self-start">

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">

              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-indigo-600">
                Session
              </p>

              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                {answers.filter(
                  (answer) =>
                    !answer.skipped
                ).length}/{questions.length} answered
              </span>

            </div>

            <div className="p-4">

              <div className="flex flex-wrap gap-1.5">

                <span className="rounded-md bg-indigo-50 px-2 py-1 text-[11px] font-semibold text-indigo-700">
                  {setup.targetRole}
                </span>

                <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600">
                  {setup.interviewType}
                </span>

                <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600">
                  {setup.difficulty}
                </span>

                <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600">
                  {setup.experienceLevel}
                </span>

              </div>

              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">

                <div
                  className="h-full rounded-full bg-indigo-500 transition-all"
                  style={{
                    width: `${
                      questions.length
                        ? Math.round(
                            (answers.filter(
                              (answer) =>
                                !answer.skipped
                            ).length /
                              questions.length) *
                              100
                          )
                        : 0
                    }%`,
                  }}
                ></div>

              </div>

              <div className="mt-2 flex justify-between text-[10px] font-medium text-slate-500">
                <span>Progress</span>
                <span>
                  {answers.filter(
                    (answer) =>
                      answer.skipped
                  ).length}{" "}
                  skipped
                </span>
              </div>

              {setup.useProjectEvidence &&
                setup.selectedProjectTitle && (
                  <div className="mt-3 flex items-start gap-2 rounded-lg bg-indigo-50 px-2.5 py-2">

                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500"></span>

                    <p className="text-[11px] leading-4 text-indigo-900">
                      <span className="font-semibold">
                        Project:
                      </span>{" "}
                      {
                        setup.selectedProjectTitle
                      }
                    </p>

                  </div>
                )}

              <details className="group mt-3 border-t border-slate-100 pt-3">

                <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] font-semibold text-slate-600">

                  Answer guide

                  <span className="text-slate-400 transition group-open:rotate-180">
                    ▾
                  </span>

                </summary>

                <ol className="mt-2 grid gap-1.5">

                  <li className="flex gap-2 text-[11px] leading-4 text-slate-500">
                    <span className="font-bold text-indigo-500">
                      1
                    </span>
                    Answer directly
                  </li>

                  <li className="flex gap-2 text-[11px] leading-4 text-slate-500">
                    <span className="font-bold text-indigo-500">
                      2
                    </span>
                    Explain your reasoning
                  </li>

                  <li className="flex gap-2 text-[11px] leading-4 text-slate-500">
                    <span className="font-bold text-indigo-500">
                      3
                    </span>
                    Give a practical example
                  </li>

                  <li className="flex gap-2 text-[11px] leading-4 text-slate-500">
                    <span className="font-bold text-indigo-500">
                      4
                    </span>
                    Mention results or limitations
                  </li>

                </ol>

              </details>

              <details className="group mt-3 border-t border-slate-100 pt-3">

                <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] font-semibold text-slate-600">

                  Recording tip

                  <span className="text-slate-400 transition group-open:rotate-180">
                    ▾
                  </span>

                </summary>

                <p className="mt-2 text-[11px] leading-4 text-slate-500">
                  Speak for 5–10 seconds. If playback is
                  silent, check Windows and Chrome
                  microphone input.
                </p>

              </details>

            </div>

          </div>

        </aside>

      </section>

    </div>
  );
}


// ------------------------------------------------
// TIMER
// ------------------------------------------------

function formatTime(seconds) {
  const safeSeconds =
    Math.max(
      0,
      Number(seconds) || 0
    );

  const minutes =
    Math.floor(
      safeSeconds / 60
    );

  const remainingSeconds =
    safeSeconds % 60;

  return `${String(
    minutes
  ).padStart(
    2,
    "0"
  )}:${String(
    remainingSeconds
  ).padStart(
    2,
    "0"
  )}`;
}


// ------------------------------------------------
// MICROPHONE BADGE
// ------------------------------------------------

function MicrophoneBadge({
  status,
}) {
  const statusData = {
    idle: {
      text:
        "Not Started",

      style:
        "bg-slate-100 text-slate-500",
    },

    requesting: {
      text:
        "Requesting...",

      style:
        "bg-amber-50 text-amber-600",
    },

    recording: {
      text:
        "Recording",

      style:
        "bg-red-50 text-red-500",
    },

    processing: {
      text:
        "Preparing Audio...",

      style:
        "bg-amber-50 text-amber-600",
    },

    ready: {
      text:
        "Recorded",

      style:
        "bg-emerald-50 text-emerald-600",
    },

    denied: {
      text:
        "Permission Denied",

      style:
        "bg-red-50 text-red-500",
    },
  };

  const current =
    statusData[status] ||
    statusData.idle;

  return (
    <span
      className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${current.style}`}
    >
      {current.text}
    </span>
  );
}


// ------------------------------------------------
// WAVEFORM
// ------------------------------------------------

function Waveform() {
  const heights = [
    25,
    50,
    35,
    70,
    45,
    80,
    30,
    60,
    40,
    75,
    35,
    55,
    28,
    68,
    40,
    72,
    30,
    50,
  ];

  return (
    <div className="mt-4 flex h-14 items-center justify-center gap-1.5">

      {heights.map(
        (
          height,
          index
        ) => (
          <span
            key={index}
            className="w-1 animate-pulse rounded-full bg-red-400"
            style={{
              height:
                `${height}%`,
            }}
          ></span>
        )
      )}

    </div>
  );
}


export default InterviewRoom;
"use client";

import { useState, useEffect, useCallback } from "react";
import styles from "./page.module.css";

type Step = "initial" | "loading" | "coaching" | "meter" | "final";
type CommitmentChoice = "yes" | "maybe" | "no" | null;

interface Message {
  role: "user" | "assistant";
  content: string;
}

const encouragingMessages = [
  "Awkwardness is just confidence in beta testing.",
  "You sound exactly like someone figuring it out.",
  "That hesitation? It's wisdom taking a breath.",
  "Messy attempts beat polished silence every time.",
  "Your voice wobbled. Your courage didn't.",
  "Progress sounds a lot like imperfection.",
  "You showed up. That's the whole game.",
];

export default function Home() {
  const [step, setStep] = useState<Step>("initial");
  const [doubt, setDoubt] = useState("");
  const [coachingResponse, setCoachingResponse] = useState("");
  const [improvRound, setImprovRound] = useState(1);
  const [improvInput, setImprovInput] = useState("");
  const [conversationHistory, setConversationHistory] = useState<Message[]>([]);
  const [improvLoading, setImprovLoading] = useState(false);
  const [awkwardScore, setAwkwardScore] = useState(0);
  const [encouragingMessage, setEncouragingMessage] = useState("");
  const [commitmentChoice, setCommitmentChoice] = useState<CommitmentChoice>(null);
  const [error, setError] = useState("");

  // Generate random score and message when entering meter step
  useEffect(() => {
    if (step === "meter") {
      setAwkwardScore(Math.floor(Math.random() * 31) + 60); // 60-90
      setEncouragingMessage(
        encouragingMessages[Math.floor(Math.random() * encouragingMessages.length)]
      );
    }
  }, [step]);

  const handleShareDoubt = async () => {
    if (!doubt.trim()) {
      setError("Please share what's on your mind");
      return;
    }

    setError("");
    setStep("loading");

    try {
      const response = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ doubt }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      setCoachingResponse(data.response);

      // Start improv with AI's opening line
      const improvStart = await fetch("/api/improv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userResponse: "Let's start the improv scene.",
          originalDoubt: doubt,
          coachingSuggestion: data.response,
          conversationHistory: [],
        }),
      });

      const improvData = await improvStart.json();

      if (improvStart.ok) {
        setConversationHistory([
          { role: "assistant", content: improvData.response },
        ]);
      }

      setStep("coaching");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setStep("initial");
    }
  };

  const handleImprovResponse = async () => {
    if (!improvInput.trim()) {
      setError("Say something! Remember: 'Yes, and...'");
      return;
    }

    setError("");
    setImprovLoading(true);

    try {
      const response = await fetch("/api/improv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userResponse: improvInput,
          originalDoubt: doubt,
          coachingSuggestion: coachingResponse,
          conversationHistory: conversationHistory,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      const newHistory: Message[] = [
        ...conversationHistory,
        { role: "user", content: improvInput },
        { role: "assistant", content: data.response },
      ];

      setConversationHistory(newHistory);
      setImprovInput("");

      if (improvRound >= 3) {
        setStep("meter");
      } else {
        setImprovRound(improvRound + 1);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setImprovLoading(false);
    }
  };

  const handleCommitment = (choice: CommitmentChoice) => {
    setCommitmentChoice(choice);
    setStep("final");
  };

  const handleReset = useCallback(() => {
    setStep("initial");
    setDoubt("");
    setCoachingResponse("");
    setImprovRound(1);
    setImprovInput("");
    setConversationHistory([]);
    setAwkwardScore(0);
    setEncouragingMessage("");
    setCommitmentChoice(null);
    setError("");
  }, []);

  const getFinalMessage = () => {
    switch (commitmentChoice) {
      case "yes":
        return "Hell yes. Go try it.";
      case "maybe":
        return "Fair. The door's open when you're ready.";
      case "no":
        return "All good. You practiced. That alone is something.";
      default:
        return "";
    }
  };

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        {/* Step 1: Initial */}
        {step === "initial" && (
          <div className={styles.card}>
            <h1 className={styles.title}>🎭 Yes, And Coach</h1>
            <p className={styles.subtitle}>Build confidence through playful improv</p>

            <div className={styles.promptSection}>
              <p className={styles.prompt}>
                Say the thing you&apos;re hesitating to say out loud.
              </p>
              <textarea
                className={styles.textarea}
                placeholder="I've been wanting to ask for a raise, but..."
                value={doubt}
                onChange={(e) => setDoubt(e.target.value)}
                rows={4}
              />
              {error && <p className={styles.error}>{error}</p>}
              <button
                className={styles.button}
                onClick={handleShareDoubt}
                disabled={!doubt.trim()}
              >
                Share →
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Loading */}
        {step === "loading" && (
          <div className={styles.card}>
            <div className={styles.loadingContainer}>
              <div className={styles.spinner}></div>
              <p className={styles.loadingText}>Listening...</p>
            </div>
          </div>
        )}

        {/* Step 3: Coaching + Improv */}
        {step === "coaching" && (
          <div className={styles.card}>
            <h2 className={styles.sectionTitle}>Your Coach Says:</h2>
            <div className={styles.coachingBox}>
              <p className={styles.coachingText}>{coachingResponse}</p>
            </div>

            <div className={styles.improvSection}>
              <h3 className={styles.improvTitle}>Let&apos;s Practice</h3>
              <p className={styles.improvSubtitle}>
                I&apos;ll start a scene, you continue with &quot;Yes, and...&quot;
              </p>

              <div className={styles.conversation}>
                {conversationHistory.map((msg, idx) => (
                  <div
                    key={idx}
                    className={
                      msg.role === "assistant"
                        ? styles.assistantMessage
                        : styles.userMessage
                    }
                  >
                    <span className={styles.messageLabel}>
                      {msg.role === "assistant" ? "Coach" : "You"}
                    </span>
                    <p className={styles.messageContent}>{msg.content}</p>
                  </div>
                ))}
              </div>

              <div className={styles.roundCounter}>Round {improvRound} of 3</div>

              <textarea
                className={styles.textarea}
                placeholder="Yes, and..."
                value={improvInput}
                onChange={(e) => setImprovInput(e.target.value)}
                rows={3}
                disabled={improvLoading}
              />
              {error && <p className={styles.error}>{error}</p>}
              <button
                className={styles.button}
                onClick={handleImprovResponse}
                disabled={!improvInput.trim() || improvLoading}
              >
                {improvLoading ? "Thinking..." : "Continue →"}
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Mess-o-Meter */}
        {step === "meter" && (
          <div className={styles.card}>
            <div className={styles.meterContainer}>
              <div className={styles.meterOuter}>
                <div
                  className={styles.meterInner}
                  style={
                    {
                      "--score": `${awkwardScore}%`,
                    } as React.CSSProperties
                  }
                >
                  <span className={styles.meterScore}>{awkwardScore}%</span>
                </div>
              </div>
              <p className={styles.meterLabel}>AWKWARD</p>
              <p className={styles.meterSubtitle}>Perfectly Human ✨</p>
            </div>

            <p className={styles.encouragement}>{encouragingMessage}</p>

            <div className={styles.commitmentSection}>
              <p className={styles.commitmentQuestion}>
                Will you try this in real life in the next 24 hours?
              </p>
              <div className={styles.commitmentButtons}>
                <button
                  className={`${styles.commitmentButton} ${styles.commitmentYes}`}
                  onClick={() => handleCommitment("yes")}
                >
                  Yes, I&apos;ll try it
                </button>
                <button
                  className={`${styles.commitmentButton} ${styles.commitmentMaybe}`}
                  onClick={() => handleCommitment("maybe")}
                >
                  Maybe
                </button>
                <button
                  className={`${styles.commitmentButton} ${styles.commitmentNo}`}
                  onClick={() => handleCommitment("no")}
                >
                  Not yet
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Final */}
        {step === "final" && (
          <div className={styles.card}>
            <div className={styles.finalContainer}>
              <span className={styles.finalEmoji}>🎪</span>
              <h2 className={styles.finalTitle}>You practiced.</h2>
              <p className={styles.finalMessage}>{getFinalMessage()}</p>
              <button className={styles.button} onClick={handleReset}>
                Try again
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

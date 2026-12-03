import { Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";

const CHAPTERS = [
  { label: "Respond", start: 3.8 },
  { label: "Answer", start: 11.2 },
  { label: "Qualify", start: 16.6 },
  { label: "Follow up", start: 23.8 },
  { label: "Book", start: 31.6 },
] as const;

/**
 * The product walkthrough video. It is a screen recording of the system's
 * interface playing one sample inquiry through all five steps, with captions.
 */
export function DemoVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [time, setTime] = useState(0);
  const tracked = useRef(false);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const onPlay = () => {
      setPlaying(true);
      setStarted(true);
      if (!tracked.current) {
        tracked.current = true;
        trackEvent("demo_interaction", { demo_view: "walkthrough_video", input_method: "play" });
      }
    };
    const onPause = () => setPlaying(false);
    const onTime = () => setTime(el.currentTime);
    el.addEventListener("play", onPlay);
    el.addEventListener("pause", onPause);
    el.addEventListener("timeupdate", onTime);
    return () => {
      el.removeEventListener("play", onPlay);
      el.removeEventListener("pause", onPause);
      el.removeEventListener("timeupdate", onTime);
    };
  }, []);

  const seek = (seconds: number) => {
    const el = video.current;
    if (!el) return;
    el.currentTime = seconds;
    void el.play().catch(() => undefined);
  };

  const current = CHAPTERS.reduce(
    (found, chapter, index) => (time >= chapter.start ? index : found),
    -1,
  );

  return (
    <div>
      <div className="relative overflow-hidden rounded-[1.75rem] bg-ink p-2.5 shadow-[0_24px_55px_-36px_rgba(11,37,69,0.4)] sm:p-3">
        <div className="relative overflow-hidden rounded-[1.25rem] bg-background">
          <video
            ref={video}
            className="block aspect-video w-full"
            poster="/demo/poster.jpg"
            preload="none"
            playsInline
            controls={started}
            aria-label="Product walkthrough: one sample inquiry from missed call to booked appointment"
          >
            <source src="/demo/walkthrough.mp4" type="video/mp4" />
            <track
              kind="captions"
              src="/demo/walkthrough.en.vtt"
              srcLang="en"
              label="English"
              default
            />
          </video>
          {!started && (
            <button
              type="button"
              onClick={() => seek(0)}
              className="group absolute inset-0 flex items-center justify-center bg-ink/10 transition-colors hover:bg-ink/20"
              aria-label="Play the 44-second product walkthrough"
            >
              <span className="inline-flex items-center gap-3 rounded-full bg-primary py-3 pr-6 pl-3 text-sm font-medium text-primary-foreground shadow-[0_18px_36px_-20px_rgba(11,37,69,0.7)] transition-transform duration-300 group-hover:scale-[1.03]">
                <span className="inline-flex size-10 items-center justify-center rounded-full bg-primary-foreground text-primary">
                  <Play className="size-4 translate-x-px fill-current" />
                </span>
                Watch the walkthrough · 0:44
              </span>
            </button>
          )}
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2" aria-label="Jump to a step">
        {CHAPTERS.map((chapter, index) => (
          <button
            key={chapter.label}
            type="button"
            onClick={() => seek(chapter.start)}
            aria-current={playing && current === index ? "step" : undefined}
            className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm transition-colors ${current === index && started ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground hover:border-primary hover:text-foreground"}`}
          >
            <span className="font-mono text-[0.68rem]">0{index + 1}</span>
            {chapter.label}
          </button>
        ))}
      </div>
    </div>
  );
}

"use client";

import { CirclePlay, FileText, RotateCcw, VideoOff } from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "../lib/cn";
import { Button } from "../primitives/Button";
import { Spinner } from "../primitives/Spinner";
import { AppLink } from "../primitives/AppLink";

export type VideoStatus = "loading" | "ready" | "error" | "ended";

export interface VideoCaptions {
  readonly src: string;
  /** BCP 47 language, for example "en". */
  readonly srclang: string;
  readonly label: string;
}

export interface VideoPlayerProps {
  readonly title: string;
  /** A direct file URL. */
  readonly src?: string;
  /** A Mux playback id (Part 55 swaps this shell for the Mux player; HLS needs it outside Safari). */
  readonly playbackId?: string;
  readonly poster?: string;
  /** Every lesson video has captions (WCAG 1.2.2). */
  readonly captions: VideoCaptions;
  /** The transcript page. */
  readonly transcriptHref?: string;
  /** Drive the status from outside (for example a player SDK); otherwise media events do. */
  readonly status?: VideoStatus;
  readonly onEnded?: () => void;
  readonly className?: string;
}

export const VIDEO_UNAVAILABLE = "Video unavailable. Read the lesson below.";

/** Lesson video: a native <video> with captions, a poster and a transcript link. */
export function VideoPlayer({
  title,
  src,
  playbackId,
  poster,
  captions,
  transcriptHref,
  status: controlled,
  onEnded,
  className,
}: VideoPlayerProps) {
  const url = src ?? (playbackId ? `https://stream.mux.com/${playbackId}.m3u8` : undefined);
  const [own, setOwn] = useState<VideoStatus>(url ? "loading" : "error");
  const status = controlled ?? own;
  const video = useRef<HTMLVideoElement>(null);

  return (
    <figure className={cn("flex flex-col gap-2", className)}>
      <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-border bg-surface-raised">
        {url && status !== "error" ? (
          <video
            ref={video}
            className="size-full"
            controls
            playsInline
            preload="metadata"
            poster={poster}
            aria-label={title}
            onLoadedData={() => {
              setOwn("ready");
            }}
            onCanPlay={() => {
              setOwn((current) => (current === "loading" ? "ready" : current));
            }}
            onError={() => {
              setOwn("error");
            }}
            onPlay={() => {
              setOwn("ready");
            }}
            onEnded={() => {
              setOwn("ended");
              onEnded?.();
            }}
          >
            <source src={url} />
            <track
              kind="captions"
              src={captions.src}
              srcLang={captions.srclang}
              label={captions.label}
              default
            />
          </video>
        ) : null}
        {status === "loading" ? (
          <div
            className="absolute inset-0 grid place-items-center bg-surface-raised"
            data-testid="video-loading"
          >
            <Spinner size="lg" label={`Loading video: ${title}`} />
          </div>
        ) : null}
        {status === "error" ? (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center"
            role="alert"
          >
            <VideoOff aria-hidden="true" className="size-8 text-text-muted" strokeWidth={1.75} />
            <p className="font-semibold text-text">{VIDEO_UNAVAILABLE}</p>
          </div>
        ) : null}
        {status === "ended" ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-bg/85 p-4 text-center">
            <CirclePlay aria-hidden="true" className="size-8 text-accent-text" strokeWidth={1.75} />
            <p className="font-semibold text-text">Finished. Mark the lesson complete below.</p>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<RotateCcw aria-hidden="true" />}
              onClick={() => {
                setOwn("ready");
                const node = video.current;
                if (node) {
                  node.currentTime = 0;
                  void node.play().catch(() => undefined);
                }
              }}
            >
              Watch again
            </Button>
          </div>
        ) : null}
      </div>
      <figcaption className="flex flex-wrap items-center justify-between gap-2 text-body-sm">
        <span className="font-semibold text-text">{title}</span>
        {transcriptHref ? (
          <AppLink
            href={transcriptHref}
            className="inline-flex min-h-6 items-center gap-1 text-accent-text underline underline-offset-4"
          >
            <FileText aria-hidden="true" className="size-4" strokeWidth={1.75} />
            Read the transcript
          </AppLink>
        ) : null}
      </figcaption>
    </figure>
  );
}

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { VIDEO_UNAVAILABLE, VideoPlayer } from "./VideoPlayer";

const captions = { src: "/c.vtt", srclang: "en", label: "English" };

function videoIn(container: HTMLElement): HTMLVideoElement {
  const video = container.querySelector("video");
  if (!video) throw new Error("no <video> rendered");
  return video;
}

describe("VideoPlayer", () => {
  it("loads with a captions track, then becomes ready", () => {
    const { container } = render(
      <VideoPlayer
        title="Win the first hour"
        src="/v.webm"
        poster="/p.jpg"
        captions={captions}
        transcriptHref="/t"
      />,
    );
    const video = videoIn(container);
    expect(video).toHaveAttribute("poster", "/p.jpg");
    const track = container.querySelector("track");
    expect(track).toHaveAttribute("kind", "captions");
    expect(track).toHaveAttribute("srclang", "en");
    expect(screen.getByTestId("video-loading")).toBeInTheDocument();
    fireEvent.loadedData(video);
    expect(screen.queryByTestId("video-loading")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Read the transcript" })).toHaveAttribute("href", "/t");
  });

  it("says the video is unavailable on error, or with no source", () => {
    const { container } = render(<VideoPlayer title="A" src="/v.webm" captions={captions} />);
    fireEvent.error(videoIn(container));
    expect(screen.getByRole("alert")).toHaveTextContent(VIDEO_UNAVAILABLE);
    render(<VideoPlayer title="B" captions={captions} />);
    expect(screen.getAllByRole("alert")).toHaveLength(2);
  });

  it("offers Watch again when ended", () => {
    const onEnded = vi.fn();
    const { container } = render(
      <VideoPlayer title="A" playbackId="abc" captions={captions} onEnded={onEnded} />,
    );
    const video = videoIn(container);
    expect(container.querySelector("source")).toHaveAttribute(
      "src",
      "https://stream.mux.com/abc.m3u8",
    );
    fireEvent.ended(video);
    expect(onEnded).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Watch again" })).toBeInTheDocument();
  });
});

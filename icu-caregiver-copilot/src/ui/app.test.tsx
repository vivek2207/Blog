import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { neverSayHits } from "../domain/neverSay";
import { catalogs } from "../i18n";
import { App } from "../App";

beforeEach(() => localStorage.clear());
afterEach(() => cleanup());

describe("interface copy", () => {
  it("keeps every visible string inside the never-say list", () => {
    for (const catalog of Object.values(catalogs)) {
      for (const [key, value] of Object.entries(catalog)) {
        expect(neverSayHits(value), key).toEqual([]);
      }
    }
  });
});

function start(status: string) {
  fireEvent.change(screen.getByRole("textbox", { name: /WhatsApp number/ }), {
    target: { value: "9876543210" },
  });
  fireEvent.click(screen.getByRole("radio", { name: status }));
  fireEvent.click(screen.getByRole("checkbox", { name: /I agree/ }));
  fireEvent.click(screen.getByRole("button", { name: "Start the free pilot on this device" }));
}

describe("signup", () => {
  it("blocks a form without consent", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Start the free pilot on this device" }));
    expect(screen.getAllByRole("alert").length).toBeGreaterThan(0);
    expect(screen.getByRole("heading", { level: 1, name: /Keep track of every promise/ })).toBeTruthy();
  });

  it("opens setup only after a valid consent", () => {
    render(<App />);
    start("Yes, admitted in the last 48 hours");
    expect(screen.getByRole("heading", { name: "Let's set up your daily ICU helper." })).toBeTruthy();
  });
});

describe("sample stay", () => {
  it("steps a brushed-off promise up, then deletes every local record", () => {
    render(<App />);
    start("No, researching for family");
    fireEvent.click(screen.getByRole("button", { name: "Start day 1" }));
    expect(screen.getByText(/Sample stay/)).toBeTruthy();

    const vague = screen.getByRole("button", { name: /same \/ very sick/ });
    fireEvent.click(vague);
    fireEvent.click(vague);
    fireEvent.click(screen.getByRole("button", { name: "Questions" }));
    const stepped = screen.getAllByText(/senior consultant or ICU head/);
    expect(stepped.length).toBeGreaterThan(0);
    expect(stepped.length).toBeLessThanOrEqual(3);

    fireEvent.click(screen.getByRole("button", { name: "Tell the nurse now" }));
    expect(screen.getByRole("alert").textContent).toMatch(/cannot assess/i);

    fireEvent.click(screen.getByRole("button", { name: "Stop and delete all data" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete all data" }));
    expect(screen.getByRole("heading", { level: 1, name: /Keep track of every promise/ })).toBeTruthy();
    expect(localStorage.getItem("icu-copilot-v1") ?? "").not.toMatch(/9876543210/);
  });
});

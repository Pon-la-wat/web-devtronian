import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { App } from "../src/App";

afterEach(cleanup);

function display() {
  return screen.getByRole("status");
}

describe("calculator", () => {
  it("[EX-1] 12 + 8 = shows 20 without any login", async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(display().textContent).toBe("0");
    await user.click(screen.getByRole("button", { name: "1" }));
    await user.click(screen.getByRole("button", { name: "2" }));
    await user.click(screen.getByRole("button", { name: "บวก" }));
    await user.click(screen.getByRole("button", { name: "8" }));
    await user.click(screen.getByRole("button", { name: "เท่ากับ" }));
    expect(display().textContent).toBe("20");
  });

  it("[EX-2] 7 ÷ 0 = shows a Thai message and C lets the user continue", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "7" }));
    await user.click(screen.getByRole("button", { name: "หาร" }));
    await user.click(screen.getByRole("button", { name: "0" }));
    await user.click(screen.getByRole("button", { name: "เท่ากับ" }));
    expect(display().textContent).toBe("หารด้วยศูนย์ไม่ได้");
    await user.click(screen.getByRole("button", { name: "C ล้างทั้งหมด" }));
    expect(display().textContent).toBe("0");
    await user.click(screen.getByRole("button", { name: "3" }));
    await user.click(screen.getByRole("button", { name: "คูณ" }));
    await user.click(screen.getByRole("button", { name: "3" }));
    await user.click(screen.getByRole("button", { name: "เท่ากับ" }));
    expect(display().textContent).toBe("9");
  });

  it("[EX-3] 123 then delete-last shows 12, then C shows 0", async () => {
    const user = userEvent.setup();
    render(<App />);
    for (const d of ["1", "2", "3"]) await user.click(screen.getByRole("button", { name: d }));
    expect(display().textContent).toBe("123");
    await user.click(screen.getByRole("button", { name: "ลบตัวล่าสุด" }));
    expect(display().textContent).toBe("12");
    await user.click(screen.getByRole("button", { name: "C ล้างทั้งหมด" }));
    expect(display().textContent).toBe("0");
  });

  it("[EX-4] typing 2.5 * 4 then Enter shows 10", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.keyboard("2.5*4{Enter}");
    expect(display().textContent).toBe("10");
  });
});

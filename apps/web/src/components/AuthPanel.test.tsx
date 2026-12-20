import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthPanel } from "./AuthPanel";
import { clearCsrfToken, getCsrfToken } from "../lib/api";

const push = vi.fn();
let fetchMock: ReturnType<typeof vi.fn>;

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push
  })
}));

describe("AuthPanel", () => {
  afterEach(() => {
    cleanup();
    clearCsrfToken();
    vi.unstubAllGlobals();
  });
  beforeEach(() => {
    push.mockReset();
    fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ csrfToken: "csrf-token" })
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 202,
        json: async () => ({
          message: "If the request can be processed, a verification message will be sent."
        })
      });
    vi.stubGlobal("fetch", fetchMock);
  });

  it("submits a registration request with CSRF protection", async () => {
    const user = userEvent.setup();
    render(<AuthPanel />);

    await user.click(screen.getByRole("tab", { name: /register/i }));
    await user.type(screen.getByLabelText(/name/i), "Test User");
    await user.type(screen.getByLabelText(/email/i), "test@example.com");
    await user.type(screen.getByLabelText(/^new password$/i), "StrongPassword123");
    await user.click(screen.getByRole("button", { name: /register/i }));

    await waitFor(() => {
      expect(screen.getByText(/verification message/i)).toBeInTheDocument();
    });

    const registerCall = fetchMock.mock.calls[1] as [string, RequestInit] | undefined;
    expect(registerCall).toBeDefined();
    if (!registerCall) {
      throw new Error("Expected register fetch call.");
    }
    const [url, init] = registerCall;
    expect(url).toContain("/api/auth/register");
    expect((init.headers as Headers).get("x-csrf-token")).toBe("csrf-token");
  });

  it("uses the rotated CSRF token after a successful sign-in", async () => {
    fetchMock
      .mockReset()
      .mockResolvedValueOnce(Response.json({ csrfToken: "anonymous" }))
      .mockResolvedValueOnce(Response.json({ csrfToken: "signed-in" }));
    const user = userEvent.setup();
    render(<AuthPanel />);
    await user.type(screen.getByLabelText("Email"), "alex@example.com");
    await user.type(screen.getByLabelText("Password"), "ExamplePass123");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    await waitFor(() => expect(push).toHaveBeenCalledWith("/dashboard"));
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/api/auth/login"),
      expect.objectContaining({ method: "POST", credentials: "include" })
    );
    await expect(getCsrfToken()).resolves.toBe("signed-in");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("allows keyboard tab changes and clears the password between modes", async () => {
    const user = userEvent.setup();
    render(<AuthPanel />);
    await user.type(screen.getByLabelText(/^password$/i), "example");
    const tab = screen.getByRole("tab", { name: "Sign in" });
    tab.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Register" })).toHaveFocus();
    expect(screen.getByLabelText(/^new password$/i)).toHaveValue("");
  });

  it("keeps the entered password when toggling visibility", async () => {
    const user = userEvent.setup();
    render(<AuthPanel />);
    const password = screen.getByLabelText(/^password$/i);
    await user.type(password, "example");
    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(password).toHaveAttribute("type", "text");
    await user.click(screen.getByRole("button", { name: "Hide password" }));
    expect(password).toHaveAttribute("type", "password");
    expect(password).toHaveValue("example");
  });
});

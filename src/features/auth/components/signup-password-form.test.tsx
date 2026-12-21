import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useForm } from "react-hook-form";

import { renderWithProviders } from "@/test/render-with-providers";

import { useCompleteSignupMutation } from "../api/use-signup-mutation";
import type { PasswordValues } from "../schemas/signup.schema";
import { SignupPasswordForm } from "./signup-password-form";

function PasswordStep({ onSubmit = vi.fn() }: { onSubmit?: (values: PasswordValues) => void }) {
  const form = useForm<PasswordValues>({ defaultValues: { password: "", confirmPassword: "" } });
  const completeMutation = useCompleteSignupMutation();
  return (
    <SignupPasswordForm form={form} completeMutation={completeMutation} onSubmit={onSubmit} errorMessage={() => null} />
  );
}

it("starts masked and toggles each password independently without submitting or clearing values", async () => {
  const user = userEvent.setup();
  const submit = vi.fn();
  renderWithProviders(<PasswordStep onSubmit={submit} />);
  const password = screen.getByLabelText("Password *");
  const confirmation = screen.getByLabelText("Confirm password *");
  expect(password).toHaveAttribute("type", "password");
  expect(confirmation).toHaveAttribute("type", "password");
  await user.type(password, "Passw0rd!");
  await user.type(confirmation, "Different1!");
  await user.click(screen.getByRole("button", { name: "Show Password" }));
  expect(password).toHaveAttribute("type", "text");
  expect(confirmation).toHaveAttribute("type", "password");
  await user.click(screen.getByRole("button", { name: "Show Confirm password" }));
  expect(confirmation).toHaveAttribute("type", "text");
  await user.click(screen.getByRole("button", { name: "Hide Password" }));
  expect(password).toHaveAttribute("type", "password");
  expect(confirmation).toHaveAttribute("type", "text");
  expect(password).toHaveValue("Passw0rd!");
  expect(confirmation).toHaveValue("Different1!");
  expect(submit).not.toHaveBeenCalled();
});

it("shows real password rules before typing and updates both directions as the user edits", async () => {
  const user = userEvent.setup();
  renderWithProviders(<PasswordStep />);
  const password = screen.getByLabelText("Password *");
  const confirmation = screen.getByLabelText("Confirm password *");
  const requirements = within(screen.getByRole("list"));
  expect(requirements.getByText(/At least 8 characters/)).toHaveTextContent("Not met");
  expect(requirements.getByText(/Password and confirm password match/)).toHaveTextContent("Not met");
  expect(password).toHaveAccessibleDescription(/Password requirements/);
  await user.type(password, "abcdefgh");
  expect(requirements.getByText(/At least 8 characters/)).toHaveTextContent(": Met");
  await user.type(confirmation, "abcdefgh");
  expect(requirements.getByText(/Password and confirm password match/)).toHaveTextContent(": Met");
  await user.clear(password);
  expect(requirements.getByText(/At least 8 characters/)).toHaveTextContent("Not met");
  expect(requirements.getByText(/Password and confirm password match/)).toHaveTextContent("Not met");
});

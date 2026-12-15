"use client";
import {
  useActionState,
  useState,
  startTransition,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  RiEyeLine,
  RiEyeOffLine,
  RiLoginBoxLine,
  RiShieldCheckLine,
  RiUserAddLine,
} from "@remixicon/react";
import {
  Input,
  inputFieldClassName,
  inputElementClassName,
} from "@/components/base/input/input";
import { Label } from "@/components/base/input/label";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { SpinnerGlyph } from "@/components/base/spinner/spinner";
import Toast from "@/components/Toast";
import OptionSelect from "@/components/OptionSelect";
import { cx } from "@/utils/cx";

type Action = (previous: string, data: FormData) => Promise<string>;

// Outlined fields, as in the design; BoardUI's hover/focus rings still apply.
const outline = "ring-1 ring-border-button-default";
const shell = cx(
  inputFieldClassName({
    isFocusWithin: false,
    isHovered: false,
    isDisabled: false,
    isInvalid: false,
  }),
  outline,
  "hover:ring-border-button-hover focus-within:ring-2 focus-within:ring-border-button-active",
);

// Submit manually so typed values survive a validation error.
function useSubmit(action: Action) {
  const [error, submit, pending] = useActionState(action, "");
  // Counts submissions so a repeated identical error shows its toast again.
  const [attempt, setAttempt] = useState(0);
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setAttempt((n) => n + 1);
    startTransition(() => submit(data));
  };
  return { error, pending, attempt, onSubmit };
}

/** Leading icon for a pending primary button: the spinner in button text colour. */
function Busy({ className }: { className?: string }) {
  return (
    <SpinnerGlyph
      size="sm"
      track={false}
      className={cx(className, "text-current")}
    />
  );
}

function Password({
  label,
  name,
  placeholder,
  autoComplete,
  hint,
  minLength,
}: {
  label: string;
  name: string;
  placeholder: string;
  autoComplete: string;
  hint?: string;
  minLength?: number;
}) {
  const [shown, show] = useState(false);
  return (
    <Input
      label={label}
      name={name}
      type={shown ? "text" : "password"}
      placeholder={placeholder}
      autoComplete={autoComplete}
      minLength={minLength}
      hint={hint}
      fieldClassName={outline}
      isRequired
      trailingAddon={
        <button
          type="button"
          className="text-foreground-icon-tertiary outline-none hover:text-foreground-icon-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring rounded-md"
          aria-label={shown ? "Hide password" : "Show password"}
          aria-pressed={shown}
          onClick={() => show(!shown)}
        >
          {shown ? (
            <RiEyeLine className="size-5" aria-hidden />
          ) : (
            <RiEyeOffLine className="size-5" aria-hidden />
          )}
        </button>
      }
    />
  );
}

function Field({
  id,
  label,
  required,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="auth-field">
      <Label id={id + "-label"} htmlFor={id} isRequired={required}>
        {label}
      </Label>
      {children}
    </div>
  );
}

function Alert({ message }: { message: string }) {
  return (
    <p role="alert" className="text-body-regular text-text-error-primary">
      {message}
    </p>
  );
}

function Note({ children }: { children: ReactNode }) {
  return (
    <p className="auth-note text-body-regular text-text-secondary">
      <RiShieldCheckLine aria-hidden />
      <span>{children}</span>
    </p>
  );
}

export function SignupForm({
  action,
  niches,
}: {
  action: Action;
  niches: readonly string[];
}) {
  const { error, pending, onSubmit } = useSubmit(action);
  const [bio, setBio] = useState("");
  const [niche, setNiche] = useState("");
  return (
    <form className="auth-form" onSubmit={onSubmit}>
      <div className="auth-pair">
        <Input
          label="Full name"
          name="name"
          placeholder="e.g. Priya Sharma"
          autoComplete="name"
          maxLength={80}
          fieldClassName={outline}
          isRequired
        />
        <Input
          label="Email address"
          name="email"
          type="email"
          placeholder="e.g. priya@example.com"
          autoComplete="email"
          fieldClassName={outline}
          isRequired
        />
      </div>
      <div className="auth-pair">
        <Input
          label="Username"
          name="username"
          placeholder="e.g. priya_writes"
          autoComplete="username"
          minLength={3}
          maxLength={30}
          inputDir="ltr"
          hint="3–30 letters, numbers or underscores"
          fieldClassName={outline}
          isRequired
        />
        <div className="auth-field">
          <OptionSelect
            label="Primary niche or expertise"
            name="niche"
            placeholder="Select your primary niche"
            options={[...niches, "Other"]}
            onChange={setNiche}
            isRequired
            triggerClassName="auth-control"
          />
          {niche === "Other" && (
            <Input
              aria-label="Your niche"
              name="customNiche"
              placeholder="Type your niche, e.g. Health & fitness"
              maxLength={40}
              fieldClassName={outline}
              isRequired
              autoFocus
            />
          )}
        </div>
      </div>
      <div className="auth-pair">
        <Password
          label="Password"
          name="password"
          placeholder="Create a strong password"
          autoComplete="new-password"
          minLength={10}
          hint="At least 10 characters"
        />
        <Password
          label="Confirm password"
          name="confirm"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          minLength={10}
        />
      </div>
      <Input
        label="Portfolio / LinkedIn / writing samples URL"
        name="website"
        type="url"
        placeholder="e.g. https://linkedin.com/in/your-name"
        maxLength={200}
        fieldClassName={outline}
      />
      <Field id="bio" label="Short bio" required>
        <div className={cx(shell, "auth-control items-start")}>
          <textarea
            id="bio"
            name="bio"
            required
            rows={2}
            maxLength={160}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="A brief introduction about you (max 160 characters)…"
            className={cx(inputElementClassName, "ps-1 pb-5")}
          />
          <small className="text-caption-1-regular text-text-tertiary">
            {bio.length} / 160
          </small>
        </div>
      </Field>
      <label className="auth-check text-body-regular text-text-secondary">
        <input type="checkbox" name="agree" required />
        <span>
          I agree to the{" "}
          <a className="link" href="/blogs/apply#guidelines" target="_blank">
            editorial guidelines
          </a>
          <span className="text-text-error-primary"> *</span>
        </span>
      </label>
      {error && <Alert message={error} />}
      <Button
        type="submit"
        disabled={pending}
        leadingIcon={pending ? Busy : RiUserAddLine}
        className="h-12 rounded-xl"
      >
        {pending ? "Creating account…" : "Create writer account"}
      </Button>
      <Note>
        We’ll email you a link to confirm your address. Confirm it, and you can
        publish straight from your writer studio.
      </Note>
    </form>
  );
}

export function SigninForm({ action }: { action: Action }) {
  const { error, pending, attempt, onSubmit } = useSubmit(action);
  return (
    <form className="auth-form" onSubmit={onSubmit}>
      <Input
        label="Email address"
        name="email"
        type="email"
        placeholder="e.g. priya@example.com"
        autoComplete="email"
        fieldClassName={outline}
        isRequired
      />
      <Password
        label="Password"
        name="password"
        placeholder="Enter your password"
        autoComplete="current-password"
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="auth-check text-body-regular text-text-secondary">
          <input type="checkbox" name="remember" defaultChecked />
          Remember me
        </label>
        <a className="link text-body-regular" href="/write/forgot">
          Forgot password?
        </a>
      </div>
      {error && !pending && <Alert message={error} />}
      {error && !pending && <Toast key={attempt} message={error} error />}
      <Button
        type="submit"
        disabled={pending}
        leadingIcon={pending ? Busy : RiLoginBoxLine}
        className="h-12 rounded-xl"
      >
        {pending ? "Signing in…" : "Sign in as writer"}
      </Button>
      <p className="auth-or text-body-regular text-text-tertiary">or</p>
      <ButtonLink
        href="/write/signup"
        variant="secondary"
        leadingIcon={RiUserAddLine}
        className="h-12 rounded-xl"
      >
        Create a writer account
      </ButtonLink>
      <Note>
        Secure sign-in. Your password is hashed and never stored in plain text.
      </Note>
    </form>
  );
}

/** Owner sign-in for the private desk: same look as the writer form. */
export function AdminSigninForm({ action }: { action: Action }) {
  const { error, pending, attempt, onSubmit } = useSubmit(action);
  return (
    <form className="auth-form" onSubmit={onSubmit} aria-busy={pending}>
      <div className="grid gap-2">
        <h2 className="text-title-2-bold">Sign in to your desk</h2>
        <p className="text-body-regular text-text-secondary">
          Enter the owner credentials to open the dashboard.
        </p>
      </div>
      <Input
        label="Email address"
        name="email"
        type="email"
        placeholder="you@example.com"
        autoComplete="username"
        inputDir="ltr"
        fieldClassName={outline}
        isRequired
      />
      <Password
        label="Password"
        name="password"
        placeholder="Enter your password"
        autoComplete="current-password"
      />
      {error && !pending && <Alert message={error} />}
      {error && !pending && <Toast key={attempt} message={error} error />}
      <Button
        type="submit"
        disabled={pending}
        leadingIcon={pending ? Busy : RiLoginBoxLine}
        className="h-12 rounded-xl"
      >
        {pending ? "Signing in…" : "Sign in"}
      </Button>
      <Note>
        Private area. Sessions last eight hours and repeated failed attempts are
        locked out for ten minutes.
      </Note>
    </form>
  );
}

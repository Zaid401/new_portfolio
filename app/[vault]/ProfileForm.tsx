"use client";
import { useActionState, useEffect, useState, startTransition } from "react";
import { ImagePlus, UserRound, Save, MapPin, Link2, Users } from "lucide-react";
import VerifiedSeal from "@/components/VerifiedSeal";
import OptionSelect from "@/components/OptionSelect";
import { niches } from "@/app/write/niches";

type Editable = {
  role: "admin" | "writer";
  name: string;
  username: string;
  bio: string | null;
  followers: number;
  website: string | null;
  location: string | null;
  niche: string | null;
  verified: number;
};

export default function ProfileForm({
  action,
  profile,
  avatar,
}: {
  /** Server action bound to the signed-in account. */
  action: (previous: string, form: FormData) => Promise<string>;
  profile: Editable;
  avatar: string | null;
}) {
  const [status, submit, pending] = useActionState(action, "");
  const [draft, setDraft] = useState({
    name: profile.name,
    username: profile.username,
    bio: profile.bio || "",
    followers: String(profile.followers),
    website: profile.website || "",
    location: profile.location || "",
    niche: profile.niche || "",
    verified: !!profile.verified,
  });
  // A niche outside the list shows as "Other" with its text in the box below.
  const [choice, setChoice] = useState(
    !profile.niche
      ? ""
      : (niches as readonly string[]).includes(profile.niche)
        ? profile.niche
        : "Other",
  );
  const [picked, pick] = useState("");
  const [error, setError] = useState("");
  const [removing, remove] = useState(false);
  useEffect(() => () => void (picked && URL.revokeObjectURL(picked)), [picked]);
  const field = (k: Exclude<keyof typeof draft, "verified">) => ({
    name: k,
    value: draft[k],
    onChange: (e: { target: { value: string } }) =>
      setDraft({ ...draft, [k]: e.target.value }),
  });
  const shown = picked || (removing ? "" : avatar);
  const message = error || (status === "saved" ? "" : status);

  return (
    <form
      className="compose writer"
      onSubmit={(e) => {
        e.preventDefault();
        setError("");
        const data = new FormData(e.currentTarget);
        startTransition(() => submit(data));
      }}
    >
      <div className="write-head">
        <UserRound />
        <div>
          <h1>Profile</h1>
          <p>How you appear on the articles you publish.</p>
        </div>
      </div>
      <div className="write-grid">
        <div className="write-main">
          <div className="write-pair">
            <label className="upload">
              <ImagePlus />
              <span>
                Avatar (1:1)
                <small>
                  {picked
                    ? "Replace selected image"
                    : "Square-cropped · JPG, PNG or WebP up to 3 MB"}
                </small>
              </span>
              <input
                type="file"
                name="avatar"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file && file.size > 3145728) {
                    e.target.value = "";
                    pick("");
                    return setError("Avatar must be under 3 MB.");
                  }
                  pick(file ? URL.createObjectURL(file) : "");
                  setError("");
                }}
              />
            </label>
            {avatar && !picked && (
              <label className="radio">
                <input
                  type="checkbox"
                  name="removeAvatar"
                  checked={removing}
                  onChange={(e) => remove(e.target.checked)}
                />
                Remove current avatar
              </label>
            )}
          </div>
          <div className="write-pair">
            <label>
              Display name *
              <input required maxLength={80} {...field("name")} />
            </label>
            <label>
              Username *
              <input
                required
                minLength={3}
                maxLength={30}
                pattern="[A-Za-z0-9_]{3,30}"
                title="3–30 letters, numbers or underscores"
                autoCapitalize="none"
                spellCheck={false}
                {...field("username")}
              />
            </label>
          </div>
          <label>
            Bio<small>{draft.bio.length} / 280</small>
            <textarea
              rows={3}
              maxLength={280}
              placeholder="A line or two about what you build and write about."
              {...field("bio")}
            />
          </label>
          <div className="write-pair">
            <label>
              Followers
              <input
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                {...field("followers")}
              />
            </label>
            <label>
              Location
              <input
                maxLength={80}
                placeholder="Kota, India"
                {...field("location")}
              />
            </label>
          </div>
          <div>
            <OptionSelect
              label="Primary niche"
              defaultValue={choice}
              options={[["", "No niche"], ...niches, "Other"]}
              onChange={(v) => {
                setChoice(v);
                setDraft({ ...draft, niche: v === "Other" ? "" : v });
              }}
            />
            {choice === "Other" && (
              <input
                aria-label="Your niche"
                maxLength={60}
                placeholder="Type your niche, e.g. Health & fitness"
                autoFocus={!profile.niche}
                {...field("niche")}
                name={undefined}
              />
            )}
            <input type="hidden" name="niche" value={draft.niche} />
          </div>
          <label>
            Website
            <input
              type="url"
              maxLength={200}
              placeholder="https://"
              {...field("website")}
            />
          </label>
          {profile.role === "admin" && (
            <label className="radio">
              <input
                type="checkbox"
                name="verified"
                checked={draft.verified}
                onChange={(e) =>
                  setDraft({ ...draft, verified: e.target.checked })
                }
              />
              <span>
                Verified account
                <small>Show the verified seal beside your name.</small>
              </span>
            </label>
          )}
        </div>
        <div className="write-side">
          <section className="profile-card" aria-label="Preview">
            <small>Preview</small>
            {shown ? (
              <img className="avatar" src={shown} alt="" />
            ) : (
              <span className="avatar">
                {(draft.name.trim()[0] || "?").toUpperCase()}
              </span>
            )}
            <div>
              <b>
                {draft.name || "Your name"}
                {draft.verified && <VerifiedSeal />}
              </b>
              <small>
                @{draft.username || "username"}
                {draft.niche && " · " + draft.niche}
              </small>
            </div>
            {draft.bio && <p>{draft.bio}</p>}
            <ul>
              <li>
                <Users />
                {new Intl.NumberFormat("en-IN").format(
                  Number(draft.followers) || 0,
                )}{" "}
                followers
              </li>
              {draft.location && (
                <li>
                  <MapPin />
                  {draft.location}
                </li>
              )}
              {draft.website && (
                <li>
                  <Link2 />
                  <bdi dir="ltr">
                    {draft.website.replace(/^https?:\/\//, "")}
                  </bdi>
                </li>
              )}
            </ul>
          </section>
        </div>
      </div>
      {message && <span role="alert">{message}</span>}
      <div className="actions write-end">
        <p role="status">
          {pending
            ? "Saving…"
            : status === "saved"
              ? "Profile saved"
              : "Changes apply to all your published articles"}
        </p>
        <button type="submit" disabled={pending} className="primary">
          <Save />
          Save profile
        </button>
      </div>
    </form>
  );
}

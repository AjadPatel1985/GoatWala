import { useEffect, useMemo, useState } from "react";
import { City, State } from "country-state-city";
import { toast } from "react-toastify";

import { AuthFormCard } from "../components/auth/AuthFormCard";
import { IndianPhoneInput } from "../components/common/IndianPhoneInput";
import { PasswordInput } from "../components/common/PasswordInput";
import { useAuth } from "../contexts/AuthContext";
import { profileImageUrl, updateMyAddresses, updateProfile } from "../services/storefront/authService";
import type { UserAddress } from "../types/auth";
import { extractIndian10Digits, isValidIndianPhone, toIndianE164 } from "../utils/indianPhone";
import { fullNameValidationMessage, isValidFullName, normalizeFullName } from "../utils/nameValidation";
import { isValidEmailShape } from "../utils/formValidation";
import { Seo } from "../seo/Seo";

type ProfileFieldErrors = {
  name?: string;
  email?: string;
  mobile?: string;
  password?: string;
};

type AddrFieldKey = "fullName" | "phone" | "delivery" | "state" | "city" | "pincode" | "country";
type AddrFieldErrors = Partial<Record<AddrFieldKey, string>>;

export const Profile = () => {
  const { user, refreshUser } = useAuth();

  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [mobileNo, setMobileNo] = useState(extractIndian10Digits(user?.mobileNo ?? ""));
  const [password, setPassword] = useState("");
  const [avatar, setAvatar] = useState<File | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const [addrFullName, setAddrFullName] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrDeliveryAddress, setAddrDeliveryAddress] = useState("");
  const [addrStateCode, setAddrStateCode] = useState("");
  const [addrStateName, setAddrStateName] = useState("");
  const [addrCity, setAddrCity] = useState("");
  const [addrPincode, setAddrPincode] = useState("");
  const [addrCountry, setAddrCountry] = useState("India");
  const [addrDeliveryNotes, setAddrDeliveryNotes] = useState("");

  const [addrError, setAddrError] = useState<string | null>(null);
  const [addrPending, setAddrPending] = useState(false);
  const [profileFieldErrors, setProfileFieldErrors] = useState<ProfileFieldErrors>({});
  const [addrFieldErrors, setAddrFieldErrors] = useState<AddrFieldErrors>({});

  const indiaStates = useMemo(() => State.getStatesOfCountry("IN"), []);
  const citiesByState = useMemo(() => {
    if (!addrStateCode) return [];
    return City.getCitiesOfState("IN", addrStateCode);
  }, [addrStateCode]);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setEmail(user.email);
    setMobileNo(extractIndian10Digits(user.mobileNo ?? ""));
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const saved =
      user.addresses?.find((a) => a.isDefault) ?? user.addresses?.[0];
    if (saved) {
      setAddrFullName(saved.fullName ?? user.name ?? "");
      setAddrPhone(extractIndian10Digits(saved.phone ?? ""));
      const line1 = String(saved.line1 ?? "").trim();
      const line2 = String(saved.line2 ?? "").trim();
      const lm = String(saved.landmark ?? "").trim();
      const merged = [line1, line2, lm].filter(Boolean).join("\n");
      setAddrDeliveryAddress(merged || line1);
      setAddrCity(saved.city ?? "");
      setAddrStateName(saved.state ?? "");
      setAddrPincode(saved.pincode ?? "");
      setAddrCountry(saved.country?.trim() || "India");
      setAddrDeliveryNotes(saved.deliveryNotes ?? "");
      const match = indiaStates.find((s) => s.name === saved.state);
      setAddrStateCode(match?.isoCode ?? "");
    } else {
      setAddrFullName(user.name ?? "");
      setAddrPhone(extractIndian10Digits(user.mobileNo ?? ""));
      setAddrDeliveryAddress("");
      setAddrStateCode("");
      setAddrStateName("");
      setAddrCity("");
      setAddrPincode("");
      setAddrCountry("India");
      setAddrDeliveryNotes("");
    }
  }, [user, indiaStates]);

  if (!user) return null;

  const imgSrc = profileImageUrl(user.profileImage);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setProfileFieldErrors({});

    const next: ProfileFieldErrors = {};
    if (!isValidFullName(name)) next.name = fullNameValidationMessage("Full name");
    const em = email.trim();
    if (!em) next.email = "Enter your email.";
    else if (!isValidEmailShape(em)) next.email = "Enter a valid email address.";
    if (mobileNo.trim() && !isValidIndianPhone(mobileNo)) next.mobile = "Mobile number must be exactly 10 digits.";
    const pw = password.trim();
    if (pw && pw.length < 6) next.password = "Password must be at least 6 characters.";

    if (Object.keys(next).length > 0) {
      setProfileFieldErrors(next);
      return;
    }

    setPending(true);
    try {
      await updateProfile({
        name: normalizeFullName(name),
        email: em,
        mobileNo: mobileNo.trim() ? toIndianE164(mobileNo) : "",
        password: password.trim() || undefined,
        profileImage: avatar,
      });
      setPassword("");
      setAvatar(null);
      await refreshUser();
      setSuccess("Profile updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setPending(false);
    }
  };

  const handleAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddrError(null);
    setAddrFieldErrors({});

    const next: AddrFieldErrors = {};
    if (!isValidFullName(addrFullName)) next.fullName = fullNameValidationMessage("Delivery full name");
    if (!isValidIndianPhone(addrPhone)) next.phone = "Delivery phone must be exactly 10 digits.";
    if (!addrDeliveryAddress.trim()) next.delivery = "Enter delivery address.";
    if (!addrStateCode.trim() || !addrStateName.trim()) next.state = "Select a state.";
    if (!addrCity.trim()) next.city = "Select a city.";
    if (!addrPincode.trim()) next.pincode = "Enter pincode.";
    if (!addrCountry.trim()) next.country = "Enter country.";

    if (Object.keys(next).length > 0) {
      setAddrFieldErrors(next);
      return;
    }

    const payload: UserAddress[] = [
      {
        fullName: normalizeFullName(addrFullName),
        phone: toIndianE164(addrPhone),
        line1: addrDeliveryAddress.trim(),
        city: addrCity.trim(),
        state: addrStateName.trim(),
        pincode: addrPincode.trim(),
        country: addrCountry.trim() || "India",
        deliveryNotes: addrDeliveryNotes.trim() || undefined,
        isDefault: true,
      },
    ];
    setAddrPending(true);
    try {
      await updateMyAddresses(payload);
      await refreshUser();
      setAddrError(null);
      setAddrFieldErrors({});
      toast.success("Delivery address saved.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not save address.";
      setAddrError(msg);
      toast.error(msg);
    } finally {
      setAddrPending(false);
    }
  };

  const roleLabel = user.roleName ?? user.activeRoleName ?? "—";

  return (
    <>
      <Seo
        title="Your profile"
        description="Manage your DeepaHerbal account, saved addresses, and preferences."
        noindex
      />
      <AuthFormCard title="Your profile" subtitle={`Signed in as ${user.email}`} wide>
      <div className="mb-6 flex flex-col items-center gap-3 sm:flex-row sm:items-start">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full border border-brand-100 bg-brand-50">
          {imgSrc ? (
            <img src={imgSrc} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-2xl font-semibold text-brand-800">
              {user.name.slice(0, 1).toUpperCase()}
            </div>
          )}
        </div>
        <div className="min-w-0 text-center sm:text-left">
          <p className="text-sm text-slate-600">
            Role: <span className="font-medium text-slate-800">{roleLabel}</span>
          </p>
          <label className="mt-2 inline-block cursor-pointer text-sm font-medium text-brand-800 hover:underline">
            Change photo
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => setAvatar(e.target.files?.[0] ?? null)}
            />
          </label>
          {avatar ? <p className="mt-1 truncate text-xs text-slate-500">{avatar.name}</p> : null}
        </div>
      </div>

      <form noValidate onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        {error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
            {error}
          </div>
        ) : null}
        {success ? (
          <div className="rounded-lg border border-brand-200 bg-brand-50 px-3 py-2 text-sm text-brand-900" role="status">
            {success}
          </div>
        ) : null}

        <div>
          <label htmlFor="profile-name" className="block text-sm font-medium text-slate-700">
            Full name
          </label>
          <input
            id="profile-name"
            name="name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setProfileFieldErrors((p) => ({ ...p, name: undefined }));
            }}
            aria-invalid={profileFieldErrors.name ? true : undefined}
            aria-describedby={profileFieldErrors.name ? "profile-name-error" : undefined}
            className={`mt-1 w-full min-w-0 rounded-lg border px-3 py-2.5 text-slate-900 shadow-sm focus:outline-none focus:ring-2 ${
              profileFieldErrors.name
                ? "border-red-300 focus:border-red-500 focus:ring-red-500/20"
                : "border-slate-200 focus:border-brand-500 focus:ring-brand-500/20"
            }`}
          />
          {profileFieldErrors.name ? (
            <p id="profile-name-error" className="mt-1 text-sm text-red-600" role="alert">
              {profileFieldErrors.name}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="profile-email" className="block text-sm font-medium text-slate-700">
            Email
          </label>
          <input
            id="profile-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setProfileFieldErrors((p) => ({ ...p, email: undefined }));
            }}
            aria-invalid={profileFieldErrors.email ? true : undefined}
            aria-describedby={profileFieldErrors.email ? "profile-email-error" : undefined}
            className={`mt-1 w-full min-w-0 rounded-lg border px-3 py-2.5 text-slate-900 shadow-sm focus:outline-none focus:ring-2 ${
              profileFieldErrors.email
                ? "border-red-300 focus:border-red-500 focus:ring-red-500/20"
                : "border-slate-200 focus:border-brand-500 focus:ring-brand-500/20"
            }`}
          />
          {profileFieldErrors.email ? (
            <p id="profile-email-error" className="mt-1 text-sm text-red-600" role="alert">
              {profileFieldErrors.email}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="profile-phone" className="block text-sm font-medium text-slate-700">
            Mobile <span className="font-normal text-slate-500">(optional)</span>
          </label>
          <IndianPhoneInput
            id="profile-phone"
            name="mobileNo"
            value={mobileNo}
            onChange={(v) => {
              setMobileNo(v);
              setProfileFieldErrors((p) => ({ ...p, mobile: undefined }));
            }}
            aria-invalid={profileFieldErrors.mobile ? true : undefined}
            aria-describedby={profileFieldErrors.mobile ? "profile-mobile-error" : undefined}
            className={
              profileFieldErrors.mobile
                ? "border-red-300 focus-within:border-red-500 focus-within:ring-red-500/20"
                : ""
            }
          />
          {profileFieldErrors.mobile ? (
            <p id="profile-mobile-error" className="mt-1 text-sm text-red-600" role="alert">
              {profileFieldErrors.mobile}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="profile-password" className="block text-sm font-medium text-slate-700">
            New password <span className="font-normal text-slate-500">(optional)</span>
          </label>
          <PasswordInput
            id="profile-password"
            name="password"
            autoComplete="new-password"
            value={password}
            onChange={(v) => {
              setPassword(v);
              setProfileFieldErrors((p) => ({ ...p, password: undefined }));
            }}
            aria-invalid={profileFieldErrors.password ? true : undefined}
            aria-describedby={profileFieldErrors.password ? "profile-password-error" : undefined}
            className={
              profileFieldErrors.password
                ? "border-red-300 focus-within:border-red-500 focus-within:ring-red-500/20"
                : ""
            }
          />
          <p className="mt-1 text-xs text-slate-500">Leave blank to keep your current password.</p>
          {profileFieldErrors.password ? (
            <p id="profile-password-error" className="mt-1 text-sm text-red-600" role="alert">
              {profileFieldErrors.password}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-lg bg-gold-500 py-3 text-sm font-semibold shadow-sm hover:bg-gold-600 text-brand-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save profile"}
        </button>
      </form>

      <div className="mt-10 border-t border-slate-200 pt-10">
        <h2 className="text-lg font-semibold text-slate-900">Default delivery address</h2>
        <p className="mt-1 text-sm text-slate-600">
          Saved for checkout. We ship across India — fields marked * are required.
        </p>

        <form noValidate onSubmit={(e) => void handleAddressSubmit(e)} className="mt-6 space-y-4">
          {addrError ? (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
              {addrError}
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="min-w-0 sm:col-span-2">
              <label htmlFor="addr-fullname" className="block text-sm font-medium text-slate-700">
                Full name *
              </label>
              <input
                id="addr-fullname"
                autoComplete="name"
                value={addrFullName}
                onChange={(e) => {
                  setAddrFullName(e.target.value);
                  setAddrFieldErrors((p) => ({ ...p, fullName: undefined }));
                }}
                aria-invalid={addrFieldErrors.fullName ? true : undefined}
                aria-describedby={addrFieldErrors.fullName ? "addr-fullname-error" : undefined}
                className={`mt-1 w-full min-w-0 rounded-lg border px-3 py-2.5 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 ${
                  addrFieldErrors.fullName
                    ? "border-red-300 focus:border-red-500 focus:ring-red-500/20"
                    : "border-slate-200 focus:border-brand-500 focus:ring-brand-500/20"
                }`}
              />
              {addrFieldErrors.fullName ? (
                <p id="addr-fullname-error" className="mt-1 text-sm text-red-600" role="alert">
                  {addrFieldErrors.fullName}
                </p>
              ) : null}
            </div>
            <div className="min-w-0 sm:col-span-2">
              <label htmlFor="addr-phone" className="block text-sm font-medium text-slate-700">
                Phone *
              </label>
              <IndianPhoneInput
                id="addr-phone"
                autoComplete="tel-national"
                value={addrPhone}
                onChange={(v) => {
                  setAddrPhone(v);
                  setAddrFieldErrors((p) => ({ ...p, phone: undefined }));
                }}
                aria-invalid={addrFieldErrors.phone ? true : undefined}
                aria-describedby={addrFieldErrors.phone ? "addr-phone-error" : undefined}
                className={
                  addrFieldErrors.phone
                    ? "border-red-300 focus-within:border-red-500 focus-within:ring-red-500/20"
                    : ""
                }
              />
              {addrFieldErrors.phone ? (
                <p id="addr-phone-error" className="mt-1 text-sm text-red-600" role="alert">
                  {addrFieldErrors.phone}
                </p>
              ) : null}
            </div>
          </div>

          <div>
            <label htmlFor="addr-delivery" className="block text-sm font-medium text-slate-700">
              Delivery address *
            </label>
            <textarea
              id="addr-delivery"
              rows={4}
              autoComplete="street-address"
              value={addrDeliveryAddress}
              onChange={(e) => {
                setAddrDeliveryAddress(e.target.value);
                setAddrFieldErrors((p) => ({ ...p, delivery: undefined }));
              }}
              aria-invalid={addrFieldErrors.delivery ? true : undefined}
              aria-describedby={addrFieldErrors.delivery ? "addr-delivery-error" : undefined}
              placeholder="House or flat no., street, area, nearby reference"
              className={`mt-1 w-full min-w-0 rounded-lg border px-3 py-2.5 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 ${
                addrFieldErrors.delivery
                  ? "border-red-300 focus:border-red-500 focus:ring-red-500/20"
                  : "border-slate-200 focus:border-brand-500 focus:ring-brand-500/20"
              }`}
            />
            {addrFieldErrors.delivery ? (
              <p id="addr-delivery-error" className="mt-1 text-sm text-red-600" role="alert">
                {addrFieldErrors.delivery}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="min-w-0">
              <label htmlFor="addr-state" className="block text-sm font-medium text-slate-700">
                State *
              </label>
              <select
                id="addr-state"
                value={addrStateCode}
                onChange={(e) => {
                  const code = e.target.value;
                  setAddrStateCode(code);
                  const selected = indiaStates.find((x) => x.isoCode === code);
                  setAddrStateName(selected?.name ?? "");
                  setAddrCity("");
                  setAddrFieldErrors((p) => ({ ...p, state: undefined, city: undefined }));
                }}
                aria-invalid={addrFieldErrors.state ? true : undefined}
                aria-describedby={addrFieldErrors.state ? "addr-state-error" : undefined}
                className={`mt-1 w-full min-w-0 rounded-lg border bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 ${
                  addrFieldErrors.state
                    ? "border-red-300 focus:border-red-500 focus:ring-red-500/20"
                    : "border-slate-200 focus:border-brand-500 focus:ring-brand-500/20"
                }`}
              >
                <option value="">Select state</option>
                {indiaStates.map((x) => (
                  <option key={x.isoCode} value={x.isoCode}>
                    {x.name}
                  </option>
                ))}
              </select>
              {addrFieldErrors.state ? (
                <p id="addr-state-error" className="mt-1 text-sm text-red-600" role="alert">
                  {addrFieldErrors.state}
                </p>
              ) : null}
            </div>
            <div className="min-w-0">
              <label htmlFor="addr-city" className="block text-sm font-medium text-slate-700">
                City *
              </label>
              <select
                id="addr-city"
                value={addrCity}
                onChange={(e) => {
                  setAddrCity(e.target.value);
                  setAddrFieldErrors((p) => ({ ...p, city: undefined }));
                }}
                disabled={!addrStateCode}
                aria-invalid={addrFieldErrors.city ? true : undefined}
                aria-describedby={addrFieldErrors.city ? "addr-city-error" : undefined}
                className={`mt-1 w-full min-w-0 rounded-lg border bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 ${
                  addrFieldErrors.city
                    ? "border-red-300 focus:border-red-500 focus:ring-red-500/20"
                    : "border-slate-200 focus:border-brand-500 focus:ring-brand-500/20"
                }`}
              >
                <option value="">{addrStateCode ? "Select city" : "Select state first"}</option>
                {citiesByState.map((x) => (
                  <option key={`${x.stateCode}-${x.name}`} value={x.name}>
                    {x.name}
                  </option>
                ))}
              </select>
              {addrFieldErrors.city ? (
                <p id="addr-city-error" className="mt-1 text-sm text-red-600" role="alert">
                  {addrFieldErrors.city}
                </p>
              ) : null}
            </div>
            <div className="min-w-0">
              <label htmlFor="addr-pincode" className="block text-sm font-medium text-slate-700">
                Pincode *
              </label>
              <input
                id="addr-pincode"
                inputMode="numeric"
                maxLength={10}
                value={addrPincode}
                onChange={(e) => {
                  setAddrPincode(e.target.value);
                  setAddrFieldErrors((p) => ({ ...p, pincode: undefined }));
                }}
                aria-invalid={addrFieldErrors.pincode ? true : undefined}
                aria-describedby={addrFieldErrors.pincode ? "addr-pincode-error" : undefined}
                className={`mt-1 w-full min-w-0 rounded-lg border px-3 py-2.5 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 ${
                  addrFieldErrors.pincode
                    ? "border-red-300 focus:border-red-500 focus:ring-red-500/20"
                    : "border-slate-200 focus:border-brand-500 focus:ring-brand-500/20"
                }`}
              />
              {addrFieldErrors.pincode ? (
                <p id="addr-pincode-error" className="mt-1 text-sm text-red-600" role="alert">
                  {addrFieldErrors.pincode}
                </p>
              ) : null}
            </div>
            <div className="min-w-0">
              <label htmlFor="addr-country" className="block text-sm font-medium text-slate-700">
                Country *
              </label>
              <input
                id="addr-country"
                value={addrCountry}
                onChange={(e) => {
                  setAddrCountry(e.target.value);
                  setAddrFieldErrors((p) => ({ ...p, country: undefined }));
                }}
                aria-invalid={addrFieldErrors.country ? true : undefined}
                aria-describedby={addrFieldErrors.country ? "addr-country-error" : undefined}
                className={`mt-1 w-full min-w-0 rounded-lg border px-3 py-2.5 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 ${
                  addrFieldErrors.country
                    ? "border-red-300 focus:border-red-500 focus:ring-red-500/20"
                    : "border-slate-200 focus:border-brand-500 focus:ring-brand-500/20"
                }`}
              />
              {addrFieldErrors.country ? (
                <p id="addr-country-error" className="mt-1 text-sm text-red-600" role="alert">
                  {addrFieldErrors.country}
                </p>
              ) : null}
            </div>
          </div>

          <div>
            <label htmlFor="addr-notes" className="block text-sm font-medium text-slate-700">
              Delivery notes <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <input
              id="addr-notes"
              type="text"
              value={addrDeliveryNotes}
              onChange={(e) => setAddrDeliveryNotes(e.target.value)}
              placeholder="e.g. Ring doorbell twice"
              className="mt-1 w-full min-w-0 rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <button
            type="submit"
            disabled={addrPending}
            className="w-full rounded-xl bg-gold-500 py-3.5 text-sm font-semibold shadow-md shadow-brand-900/15 transition hover:bg-gold-600 text-brand-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {addrPending ? "Saving address…" : "Save delivery address"}
          </button>
        </form>
      </div>
    </AuthFormCard>
    </>
  );
};

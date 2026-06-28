import { useState, useEffect, useRef } from 'react'

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'

import { Button } from '@/components/ui/Button'

import { Input } from '@/components/ui/Input'

import { PasswordInput } from '@/components/ui/PasswordInput'

import { toast } from 'react-toastify'

import { Upload } from 'lucide-react'

import profileFallback from '@/assets/employee-profile.png'

import { BASE_URL_IMAGE } from '@/constants/api'

import { updateProfile } from '@/services/authService'



/** Stored profile paths are usually filenames; data URLs / http(s) are used as-is. */
function resolveProfileImageSrc(raw: string | null | undefined): string | null {

  if (!raw?.trim()) return null

  const s = raw.trim()

  if (s.startsWith('http') || s.startsWith('data:') || s.startsWith('blob:')) return s

  return `${BASE_URL_IMAGE}${s.replace(/^\//, '')}`

}



interface AuthUser {

  name?: string

  email?: string

  profileImage?: string

  profile_image?: string

  avatar?: string

  image?: string

}



export function Profile() {

  const fileInputRef = useRef<HTMLInputElement>(null)

  const [user, setUser] = useState<AuthUser | null>(null)

  const [name, setName] = useState('')

  const [email, setEmail] = useState('')

  const [password, setPassword] = useState('')

  const [confirmPassword, setConfirmPassword] = useState('')

  const [profileImageError, setProfileImageError] = useState(false)

  const [profilePreview, setProfilePreview] = useState<string | null>(null)

  const [profileFile, setProfileFile] = useState<File | null>(null)

  const [saving, setSaving] = useState(false)



  useEffect(() => {

    try {

      const stored = localStorage.getItem('authUser')

      if (stored) {

        const parsed = JSON.parse(stored) as AuthUser

        setUser(parsed)

        setName(parsed.name ?? '')

        setEmail(parsed.email ?? '')

      }

    } catch {

      setUser(null)

    }

  }, [])



  const rawProfileStored =

    user?.profileImage ??

    user?.profile_image ??

    user?.avatar ??

    user?.image ??

    null



  const profileImageUrl: string | null = profilePreview

    ?? (rawProfileStored ? resolveProfileImageSrc(rawProfileStored) : null)

  const showFallbackImage = !profileImageUrl || profileImageError



  // Allow image to load again after URL changes (e.g. after save with new filename)

  useEffect(() => {

    setProfileImageError(false)

  }, [profileImageUrl])



  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {

    const file = e.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {

      toast.error('Please select an image file (e.g. JPG, PNG).')

      return

    }

    const reader = new FileReader()

    reader.onload = () => setProfilePreview(reader.result as string)

    reader.readAsDataURL(file)

    setProfileImageError(false)

    setProfileFile(file)

  }



  const handleSave = async (e: React.FormEvent) => {

    e.preventDefault()

    if (password.trim() && password !== confirmPassword) {

      toast.warning('Password and Confirm password do not match.')

      return

    }

    setSaving(true)

    try {

      const effectiveName = name.trim() || user?.name || ''

      const effectiveEmail = email.trim() || user?.email || ''



      const data = await updateProfile({

        name: effectiveName,

        email: effectiveEmail,

        password: password.trim() || undefined,

        profileImage: profileFile ?? undefined,

      })



      // API returns `{ status, message, data: userDoc }` — not `data.user`

      const serverUser = (data as { data?: AuthUser; user?: AuthUser })?.data

        ?? (data as { user?: AuthUser })?.user

        ?? null

      const baseUser = { ...(user || {}), ...(serverUser || {}) } as AuthUser & Record<string, unknown>



      const nextUser: AuthUser & Record<string, unknown> = {

        ...baseUser,

        name: effectiveName,

        email: effectiveEmail,

        profileImage:

          serverUser?.profileImage ??

          (profilePreview ?? (baseUser.profileImage as string | undefined)),

      }



      localStorage.setItem('authUser', JSON.stringify(nextUser))

      setUser(nextUser)

      setProfilePreview(null)

      setProfileFile(null)

      setProfileImageError(false)

      if (fileInputRef.current) fileInputRef.current.value = ''



      // Notify other parts of the app (e.g. Header) that profile changed

      window.dispatchEvent(new Event('authUserUpdated'))



      if (password.trim()) {

        setPassword('')

        setConfirmPassword('')

        toast.success('Profile updated. Password change requires API integration.')

      } else {

        toast.success('Profile updated.')

      }

    } catch {

      toast.error('Failed to update profile.')

    } finally {

      setSaving(false)

    }

  }



  return (

    <div className="min-w-0 w-full max-w-full overflow-x-hidden space-y-4 sm:space-y-5 md:space-y-6">

      <h1 className="min-w-0 truncate text-xl font-semibold leading-tight text-primary sm:text-2xl">

        Profile

      </h1>



      <Card className="w-full max-w-full p-4 sm:p-5 md:p-6 lg:p-8">

        <CardHeader className="mb-3 sm:mb-4">

          <CardTitle className="text-base font-semibold text-primary sm:text-lg">

            Your information

          </CardTitle>

        </CardHeader>

        <CardContent>

          <form onSubmit={handleSave} className="space-y-4 sm:space-y-5 md:space-y-6">

            {/* Profile Image with file upload */}

            <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start sm:gap-4 md:gap-5">

              <div className="relative shrink-0">

                <div className="h-20 w-20 rounded-full border-2 border-border overflow-hidden bg-border sm:h-24 sm:w-24 md:h-28 md:w-28">

                  {showFallbackImage ? (

                    <img

                      src={profileFallback}

                      alt="Profile"

                      className="w-full h-full object-cover"

                    />

                  ) : (

                    <img

                      src={profileImageUrl!}

                      alt="Profile"

                      className="w-full h-full object-cover"

                      onError={() => setProfileImageError(true)}

                    />

                  )}

                </div>

                <input

                  ref={fileInputRef}

                  type="file"

                  accept="image/*"

                  onChange={handleFileChange}

                  className="sr-only"

                  aria-label="Upload profile image"

                />

                <button

                  type="button"

                  onClick={() => fileInputRef.current?.click()}

                  className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border-2 border-rectangle bg-primary text-white shadow hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary/20 sm:h-9 sm:w-9"

                  aria-label="Upload profile image"

                >

                  <Upload className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden />

                </button>

              </div>

            </div>



            {/* Two columns: left (Name, Email) | right (Password, Confirm Password) */}

            <div className="grid min-w-0 grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 md:gap-6 lg:gap-8">

              {/* Left column */}

              <div className="min-w-0 space-y-4 sm:space-y-5">

                <div className="space-y-1.5">

                  <label htmlFor="profile-name" className="block text-sm font-medium text-primary">

                    Name

                  </label>

                  <Input

                    id="profile-name"

                    type="text"

                    placeholder="Enter your name"

                    value={name}

                    onChange={(e) => setName(e.target.value)}

                    className="min-w-0 rounded-xl border-border py-2.5 sm:py-3"

                  />

                </div>

                <div className="space-y-1.5">

                  <label htmlFor="profile-email" className="block text-sm font-medium text-primary">

                    Email

                  </label>

                  <Input

                    id="profile-email"

                    type="email"

                    placeholder="Enter your email"

                    value={email}

                    onChange={(e) => setEmail(e.target.value)}

                    className="min-w-0 rounded-xl border-border py-2.5 sm:py-3"

                  />

                </div>

              </div>



              {/* Right column */}

              <div className="min-w-0 space-y-4 sm:space-y-5">

                <div className="space-y-1.5">

                  <label htmlFor="profile-password" className="block text-sm font-medium text-primary">

                    Password <span className="text-xs text-text-secondary">(Leave blank to keep current.)</span>

                  </label>

                  <PasswordInput

                    id="profile-password"

                    placeholder=""

                    value={password}

                    onChange={(e) => setPassword(e.target.value)}

                    className="min-w-0 rounded-xl border-border py-2.5 sm:py-3"

                    showAriaLabel="Show password"

                    hideAriaLabel="Hide password"

                  />

                 

                </div>

                <div className="space-y-1.5">

                  <label htmlFor="profile-confirm-password" className="block text-sm font-medium text-primary">

                    Confirm Password

                  </label>

                  <PasswordInput

                    id="profile-confirm-password"

                    placeholder=""

                    value={confirmPassword}

                    onChange={(e) => setConfirmPassword(e.target.value)}

                    className="min-w-0 rounded-xl border-border py-2.5 sm:py-3"

                    showAriaLabel="Show confirm password"

                    hideAriaLabel="Hide confirm password"

                  />

                </div>

              </div>

            </div>



            <div className="pt-2">

              <Button

                type="submit"

                disabled={saving}

                className="w-full rounded-xl px-5 py-2.5 font-medium sm:w-auto sm:px-6 sm:py-3 disabled:opacity-60 disabled:cursor-not-allowed"

              >

                {saving ? 'Saving...' : 'Save changes'}

              </Button>

            </div>

          </form>

        </CardContent>

      </Card>

    </div>

  )

}


import { registerUser, loginUser, logoutUser } from "@/lib/firebase/auth";
import { getData, setData, updateData } from "@/lib/firebase/database";
import { UserProfile, UserRole } from "@/types/user";
import { OrganizerProfile } from "@/types/organizer";

export async function signUpUser(
  email: string,
  pass: string,
  fullName: string,
  role: UserRole = 'attendee',
  city: string = 'Lahore'
): Promise<UserProfile> {
  const user = await registerUser(email, pass, fullName);
  if (!user) {
    throw new Error("Failed to create Firebase Authentication account");
  }

  const now = new Date().toISOString();
  const profile: UserProfile = {
    id: user.uid,
    email: user.email || email,
    fullName: fullName,
    role: role,
    city: city,
    createdAt: now,
    notificationPreferences: {
      emailUpdates: true,
      smsAlerts: false,
      eventReminders: true,
      promotionalOffers: true,
    },
  };

  await setData(`users/${user.uid}`, profile);

  if (role === 'organizer') {
    const orgProfile: OrganizerProfile = {
      userId: user.uid,
      organizationName: fullName,
      contactEmail: email,
      contactPhone: '',
      city: city,
      bio: `Official organizer profile for ${fullName}.`,
      verified: false,
      totalEventsHosted: 0,
      totalTicketsSold: 0,
      totalRevenue: 0,
      createdAt: now,
    };
    await setData(`organizers/${user.uid}`, orgProfile);
  }

  return profile;
}

export async function signIn(email: string, pass: string): Promise<UserProfile> {
  const user = await loginUser(email, pass);
  if (!user) {
    throw new Error("Login failed");
  }

  let profile = await getData<UserProfile>(`users/${user.uid}`);
  if (!profile) {
    // If not in database yet, create a default profile
    profile = {
      id: user.uid,
      email: user.email || email,
      fullName: user.displayName || email.split('@')[0],
      role: 'attendee',
      createdAt: new Date().toISOString(),
    };
    await setData(`users/${user.uid}`, profile);
  }

  return profile;
}

export async function signOutUser(): Promise<void> {
  await logoutUser();
}

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  return getData<UserProfile>(`users/${uid}`);
}

export async function updateUserProfile(uid: string, updates: Partial<UserProfile>): Promise<void> {
  await updateData(`users/${uid}`, {
    ...updates,
    updatedAt: new Date().toISOString(),
  });
}

export async function toggleSaveEvent(userId: string, eventId: string): Promise<boolean> {
  const current = await getData<boolean>(`savedEvents/${userId}/${eventId}`);
  const newState = !current;
  
  if (newState) {
    await setData(`savedEvents/${userId}/${eventId}`, true);
    await setData(`users/${userId}/savedEvents/${eventId}`, true);
  } else {
    await setData(`savedEvents/${userId}/${eventId}`, null);
    await setData(`users/${userId}/savedEvents/${eventId}`, null);
  }

  return newState;
}

export async function getSavedEventIds(userId: string): Promise<string[]> {
  const saved = await getData<Record<string, boolean>>(`savedEvents/${userId}`);
  if (!saved) return [];
  return Object.keys(saved).filter(id => saved[id]);
}

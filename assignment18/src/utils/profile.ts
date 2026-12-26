export type Profile = {
  fullName: string;
  email: string;
  initials: string;
  memberSince: string;
};

type UserLike = {
  email?: string;
  created_at?: string;
  user_metadata?: Record<string, unknown>;
};

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function formatDate(value?: string): string {
  const date = new Date(value ?? '');
  if (Number.isNaN(date.getTime())) return 'Not available';
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

function getInitials(name: string): string {
  const words = name.split(/\s+/).filter(Boolean);
  const letters =
    words.length > 1
      ? [...words[0]][0] + [...words[words.length - 1]][0]
      : [...name].slice(0, 2).join('');
  return letters.toUpperCase();
}

// The user can edit their own metadata, so it is only for display, never for permissions.
export function toProfile(user: UserLike): Profile {
  const rawName = user.user_metadata?.full_name;
  const name = typeof rawName === 'string' ? rawName.trim() : '';
  const email = user.email ?? '';

  return {
    fullName: name || 'CampusStore student',
    email: email || 'Not available',
    initials: getInitials(name || email || 'CS'),
    memberSince: formatDate(user.created_at),
  };
}

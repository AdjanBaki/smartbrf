import { useMemo } from 'react';

import { useAppStore } from '@/store/useAppStore';

export const useCurrentProfile = () => {
  const profiles = useAppStore((state) => state.profiles);
  const activeProfileId = useAppStore((state) => state.activeProfileId);

  return useMemo(
    () => profiles.find((profile) => profile.id == activeProfileId),
    [activeProfileId, profiles]
  );
};

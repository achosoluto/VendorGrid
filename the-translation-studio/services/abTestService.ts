export type ABGroup = 'control' | 'treatment';

const STORAGE_KEY = 'translation-studio-ab-group';

export function getGroup(): ABGroup {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === 'control' || stored === 'treatment') {
    return stored;
  }
  // Randomly assign 50/50
  const group: ABGroup = Math.random() < 0.5 ? 'control' : 'treatment';
  localStorage.setItem(STORAGE_KEY, group);
  return group;
}

export function setGroup(group: ABGroup): void {
  localStorage.setItem(STORAGE_KEY, group);
}
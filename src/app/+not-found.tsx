import { MissingReading } from '@/components/MissingReading';

/** Any address the app does not know. */
export default function NotFoundScreen() {
  return <MissingReading title="No such page." text="That address does not lead anywhere in the diary." />;
}

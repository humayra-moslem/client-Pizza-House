export interface IEvent {
  _id: string;
  title: string;
  description: string;
  type: string;
  date: string;
  location: string;
  thumbnailUrl?: string;
  ownerId?: string;
  ownerEmail?: string;
}

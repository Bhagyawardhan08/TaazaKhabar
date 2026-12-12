export interface User {
    id: string;
    name: string;
    email: string;
    profilePicture?: string;
    savedNewsIds: string[];
}
export interface Message {
  id: number;
  text: string;
  from: "user" | "assistant";
}

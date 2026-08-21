export interface FreeModel {
  readonly id: string;
  readonly name: string;
  readonly vendor: string;
  readonly initial: string;
  readonly contextLength: number;
  readonly formattedContext: string;
  readonly description: string;
  readonly pricing: {
    readonly prompt: string;
    readonly completion: string;
  };
}
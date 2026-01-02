import { LearningEvent } from '../types';

export type EventCallback = (event: LearningEvent) => void;

/**
 * EventBus - Simple Pub/Sub service for system-wide learning events.
 * Decouples service logic from UI components.
 */
class EventBus {
    private listeners: EventCallback[] = [];

    /**
     * Subscribe to new events.
     * @param callback Function to be called when an event is published.
     * @returns Unsubscribe function.
     */
    subscribe(callback: EventCallback): () => void {
        this.listeners.push(callback);
        return () => {
            this.listeners = this.listeners.filter(cb => cb !== callback);
        };
    }

    /**
     * Publish a new learning event to all subscribers.
     * @param event The event data.
     */
    publish(event: LearningEvent) {
        this.listeners.forEach(callback => {
            try {
                callback(event);
            } catch (err) {
                console.error('EventBus: Error in subscriber callback:', err);
            }
        });
    }
}

export const eventBus = new EventBus();

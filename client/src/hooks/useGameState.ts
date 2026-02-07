import { useState, useEffect, useCallback } from 'react';
import type { GameState } from '../types/game';

const STORAGE_KEY = 'maou_gakuin_save';

const initialState: GameState = {
  currentScene: 'start',
  chapter: 1,
  magicPower: 10000,
  maxMagicPower: 10000,
  location: '封印の間',
  inventory: ['古代の記憶結晶', '創万杖ヴァルナガ'],
  flags: {},
  relationships: {
    trust: 0,
    friendship: 0,
    respect: 0
  },
  conversationHistory: [],
  customActions: []
};

export function useGameState() {
  const [gameState, setGameState] = useState<GameState>(initialState);
  const [isLoading, setIsLoading] = useState(true);

  // Load game state from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setGameState(parsed);
      }
    } catch (error) {
      console.error('Failed to load game state:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Save game state to localStorage
  const saveGame = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
      return true;
    } catch (error) {
      console.error('Failed to save game state:', error);
      return false;
    }
  }, [gameState]);

  // Update game state
  const updateGameState = useCallback((updates: Partial<GameState>) => {
    setGameState(prev => ({ ...prev, ...updates }));
  }, []);

  // Reset game
  const resetGame = useCallback(() => {
    setGameState(initialState);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  // Navigate to scene
  const goToScene = useCallback((sceneId: string, magicCost: number = 0, location?: string) => {
    setGameState(prev => {
      const newState = {
        ...prev,
        currentScene: sceneId,
        magicPower: Math.max(0, prev.magicPower - magicCost)
      };
      
      if (location) {
        newState.location = location;
      }
      
      return newState;
    });
  }, []);

  // Add to inventory
  const addToInventory = useCallback((item: string) => {
    setGameState(prev => ({
      ...prev,
      inventory: [...prev.inventory, item]
    }));
  }, []);

  // Set flag
  const setFlag = useCallback((flag: string, value: boolean) => {
    setGameState(prev => ({
      ...prev,
      flags: { ...prev.flags, [flag]: value }
    }));
  }, []);

  // Update relationship
  const updateRelationship = useCallback((type: keyof GameState['relationships'], change: number) => {
    setGameState(prev => ({
      ...prev,
      relationships: {
        ...prev.relationships,
        [type]: Math.max(0, Math.min(100, prev.relationships[type] + change))
      }
    }));
  }, []);

  // Add conversation to history
  const addToHistory = useCallback((action: string, result: string) => {
    setGameState(prev => ({
      ...prev,
      conversationHistory: [
        ...prev.conversationHistory,
        { action, result }
      ].slice(-10) // Keep only last 10 entries
    }));
  }, []);

  // Restore magic power
  const restoreMagic = useCallback((amount: number) => {
    setGameState(prev => ({
      ...prev,
      magicPower: Math.min(prev.maxMagicPower, prev.magicPower + amount)
    }));
  }, []);

  return {
    gameState,
    isLoading,
    saveGame,
    updateGameState,
    resetGame,
    goToScene,
    addToInventory,
    setFlag,
    updateRelationship,
    addToHistory,
    restoreMagic
  };
}

import { NextResponse } from 'next/server';

const mockPlayers = [
  { id: 'player1', name: 'Alice' },
  { id: 'player2', name: 'Bob' },
  { id: 'player3', name: 'Charlie' },
  { id: 'player4', name: 'David' },
  { id: 'player5', name: 'Eve' },
];

export async function GET() {
  const shuffled = [...mockPlayers].sort(() => 0.5 - Math.random());
  const selectedPlayers = shuffled.slice(0, 2);

  return NextResponse.json(selectedPlayers);
}
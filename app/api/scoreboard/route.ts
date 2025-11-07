import { NextResponse } from 'next/server';

interface ScoreEntry {
  name: string;
  wins: number;
}

let scoreboard: ScoreEntry[] = [
  { name: 'Alice', wins: 10 },
  { name: 'Bob', wins: 8 },
  { name: 'Charlie', wins: 7 },
  { name: 'David', wins: 5 },
  { name: 'Eve', wins: 3 },
];

export async function GET() {
  // Sort the scoreboard by wins in descending order
  const sortedScoreboard = [...scoreboard].sort((a, b) => b.wins - a.wins);
  return NextResponse.json(sortedScoreboard);
}

export async function POST(request: Request) {
  const { name, wins } = await request.json();

  const existingEntryIndex = scoreboard.findIndex(entry => entry.name === name);

  if (existingEntryIndex !== -1) {
    scoreboard[existingEntryIndex].wins += wins;
  } else {
    scoreboard.push({ name, wins });
  }

  // Sort the scoreboard after update
  scoreboard.sort((a, b) => b.wins - a.wins);

  return NextResponse.json({ message: 'Scoreboard updated successfully', scoreboard });
}
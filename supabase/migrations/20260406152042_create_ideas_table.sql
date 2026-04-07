/*
  # Create Ideas Table for AI Startup Validator

  1. New Tables
    - `ideas`
      - `id` (uuid, primary key) - Unique identifier for each idea
      - `title` (text, required) - The startup idea title
      - `description` (text, required) - Detailed description of the idea
      - `problem` (text) - AI-generated problem summary
      - `customer` (text) - AI-generated customer persona
      - `market` (text) - AI-generated market overview
      - `competitors` (jsonb) - Array of competitor objects with name and differentiation
      - `tech_stack` (text array) - Suggested technologies for MVP
      - `risk_level` (text) - Low/Medium/High risk assessment
      - `profitability_score` (integer) - Score from 0-100
      - `justification` (text) - AI reasoning for the assessment
      - `created_at` (timestamptz) - Timestamp of idea creation
      - `updated_at` (timestamptz) - Timestamp of last update

  2. Security
    - Enable RLS on `ideas` table
    - Add policy for public read access (for demo purposes)
    - Add policy for public insert access (for demo purposes)
    - Add policy for public delete access (for demo purposes)
*/

CREATE TABLE IF NOT EXISTS ideas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  problem text,
  customer text,
  market text,
  competitors jsonb DEFAULT '[]'::jsonb,
  tech_stack text[],
  risk_level text,
  profitability_score integer,
  justification text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE ideas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read ideas"
  ON ideas
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anyone can insert ideas"
  ON ideas
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anyone can delete ideas"
  ON ideas
  FOR DELETE
  TO anon
  USING (true);

CREATE INDEX IF NOT EXISTS ideas_created_at_idx ON ideas(created_at DESC);
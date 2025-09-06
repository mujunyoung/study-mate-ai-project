-- Drop existing INSERT policy for users table if it exists
DROP POLICY IF EXISTS "Users can insert own profile" ON users;

-- Create a new INSERT policy that allows users to insert their own profile
-- This is needed during signup when the user creates their profile
CREATE POLICY "Enable insert for authenticated users only" ON users
  FOR INSERT 
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Also ensure the anon role can't insert (for security)
-- But we need to allow the authenticated user to insert during signup

-- Alternative approach: Allow insert for users where the ID matches the auth.uid()
-- This works even during the signup process
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON users;

CREATE POLICY "Users can insert own profile during signup" ON users
  FOR INSERT 
  WITH CHECK (
    -- Allow insert if the ID being inserted matches the current auth user ID
    id = auth.uid()
  );

-- Make sure other policies are correct
DROP POLICY IF EXISTS "Users can view own profile" ON users;
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT 
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON users;
CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE 
  USING (auth.uid() = id);

-- Check if RLS is enabled
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
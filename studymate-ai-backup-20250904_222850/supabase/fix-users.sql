-- Update all existing users to be email confirmed
UPDATE auth.users 
SET email_confirmed_at = NOW() 
WHERE email_confirmed_at IS NULL;

-- Check the status
SELECT id, email, email_confirmed_at, created_at 
FROM auth.users;
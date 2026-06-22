const fs = require('fs');
const path = require('path');

const clientFiles = [
  'src/app/(main)/settings/billing/checkout/page.tsx',
  'src/app/(main)/settings/billing/page.tsx',
  'src/app/admin/payments/page.tsx',
  'src/app/studio/upload/page.tsx'
];

const serverFiles = [
  'src/app/api/admin/approve-payment/route.ts'
];

clientFiles.forEach(relPath => {
  const file = path.join(__dirname, relPath);
  if (!fs.existsSync(file)) return;
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(/import\s+\{\s*createClientComponentClient\s*\}\s+from\s+['"]@supabase\/auth-helpers-nextjs['"]/g, "import { createClient } from '@/lib/supabase/client'");
  content = content.replace(/createClientComponentClient\(\)/g, "createClient()");
  fs.writeFileSync(file, content, 'utf8');
  console.log(`Updated client auth helpers in: ${relPath}`);
});

serverFiles.forEach(relPath => {
  const file = path.join(__dirname, relPath);
  if (!fs.existsSync(file)) return;
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(/import\s+\{\s*createRouteHandlerClient\s*\}\s+from\s+['"]@supabase\/auth-helpers-nextjs['"]/g, "import { createClient as createServerClient } from '@/lib/supabase/server'");
  content = content.replace(/createRouteHandlerClient\(\{.*?\}\)/g, "await createServerClient()");
  fs.writeFileSync(file, content, 'utf8');
  console.log(`Updated server auth helpers in: ${relPath}`);
});

async function getJobs() {
  const params = new URLSearchParams({
    count: '10', level: 'senior', type: 'full-time', tag: 'python', order: 'match',
  });
  // For one employer, set employer to a companySlug returned by a job.
  const response = await fetch(
    `https://jobicy.com/api/jobs?${params}`,
    { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(30000) }
  );
  const data = await response.json();
  if (!response.ok || data.success === false) {
    throw new Error(`HTTP ${response.status}: ${data.error || 'API request failed'}`);
  }
  if (!Array.isArray(data.jobs)) throw new Error('Invalid jobs response');
  console.log(`Found ${data.jobs.length} jobs`);
  console.log(data.jobs);
  // Each job includes companySlug, expiryDate, jobLevelSlugs and jobTypeSlugs.
  console.log('Next cursor:', data.nextCursor);
}

getJobs().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});

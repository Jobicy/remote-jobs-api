async function main() {
  const [id, ...extra] = process.argv.slice(2);
  if (!id || extra.length || !/^[1-9][0-9]{0,15}$/.test(id) || !Number.isSafeInteger(Number(id))) {
    throw new Error('Usage: node examples/job.js JOB_ID (1–9007199254740991)');
  }
  const url = new URL('https://jobicy.com/api/jobs');
  url.searchParams.set('jobId', id);
  const response = await fetch(url, {
    headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(30000),
  });
  const data = await response.json();
  if (response.status === 404 || response.status === 410) {
    console.log(JSON.stringify({ id: Number(id), status: response.status === 410 ? 'closed' : 'unknown', error: data.error }));
    return;
  }
  if (!response.ok || data.success !== true || !Array.isArray(data.jobs) || data.jobs.length !== 1 || data.jobs[0].id !== Number(id)) {
    throw new Error(data.error || `Invalid job response (HTTP ${response.status})`);
  }
  console.log(JSON.stringify(data.jobs[0], null, 2));
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});

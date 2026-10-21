/** Điểm vào duy nhất; mặc định ghi sổ, --dry-run chỉ xem trước. */
if(!process.argv.includes('--dry-run')&&!process.argv.includes('--selftest')&&!process.argv.includes('--apply'))process.argv.push('--apply');
require('./sync-execution-registry.cjs').main().catch(e=>{console.error(e.stack);process.exitCode=1;});

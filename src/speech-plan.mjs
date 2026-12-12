export const speechPlan=Object.freeze({euro:100,generations:60,minutes:120,maxClipMinutes:4});
export function speechEstimate(generations,minutes,months){
 if(!Number.isInteger(generations)||generations<0||generations>100000||!Number.isFinite(minutes)||minutes<0||minutes>100000||!Number.isInteger(months)||months<1||months>36)return null;
 const p=speechPlan;
 return {total:months*p.euro,remainingGenerations:Math.max(0,p.generations-generations),
 remainingMinutes:Math.max(0,p.minutes-minutes),generationOver:Math.max(0,generations-p.generations),minutesOver:Math.max(0,minutes-p.minutes)};
}

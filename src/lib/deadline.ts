export function withDeadline<T>(operation: Promise<T>, milliseconds = 8000): Promise<T> {
 return new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error('Connection is taking too long; using this device’s saved copy.')), milliseconds);
  operation.then(value => { clearTimeout(timer); resolve(value); }, error => { clearTimeout(timer); reject(error); });
 });
}

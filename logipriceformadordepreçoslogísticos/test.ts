async function test() {
  const res = await fetch('http://localhost:3000/api/maps/geocode?address=Sao+Paulo');
  const text = await res.text();
  console.log('STATUS:', res.status);
  console.log('BODY:', text);
}
test();

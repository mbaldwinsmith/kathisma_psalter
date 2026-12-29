// The first edition stored row labels, including the duplicate 13 in Psalm 144.
// Links using #/brenton/ are already in source coordinates.
const formerlyCombined=[10, 13, 14, 15, 16, 22, 23, 24, 25, 26, 27, 28, 31, 32, 34, 36, 42, 49, 65, 70, 71, 72, 73, 77, 78, 81, 85, 86, 89, 90, 92, 93, 94, 95, 96, 97, 98, 99, 100, 102, 103, 104, 105, 106, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 140, 142, 143, 144, 145, 146, 147, 148, 149, 150, 151]
export function migrateRef(ref){
 if(!ref)return ref
 const [ps,key]=ref.split('/'), n=Number(ps)
 let dest
 if(key==='title')dest=n===71?'20':formerlyCombined.includes(n)?'1':'title'
 else if(n===115&&key==='4')dest='4a'
 else if(n===144&&key==='13')dest='13a'
 else if(n===144&&key==='13-2')dest='14'
 else dest=Number(key)+([1,2,118].includes(n)?0:n===50?2:1)
 return ps+'/'+dest
}

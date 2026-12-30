// symbol, name, Z, valence electrons, Pauling electronegativity, kind, shells, column, row, colour
const raw = [
 ['H','hydrogen',1,1,2.20,'nonmetal','1',1,1,'#e8edf7'],
 ['He','helium',2,2,null,'noble','2',8,1,'#9be7e0'],
 ['Li','lithium',3,1,0.98,'metal','2,1',1,2,'#c99cff'],
 ['Be','beryllium',4,2,1.57,'metal','2,2',2,2,'#b6e36b'],
 ['B','boron',5,3,2.04,'metalloid','2,3',3,2,'#ffb4a2'],
 ['C','carbon',6,4,2.55,'nonmetal','2,4',4,2,'#8d99ae'],
 ['N','nitrogen',7,5,3.04,'nonmetal','2,5',5,2,'#6c8cff'],
 ['O','oxygen',8,6,3.44,'nonmetal','2,6',6,2,'#ff6b6b'],
 ['F','fluorine',9,7,3.98,'nonmetal','2,7',7,2,'#7ee081'],
 ['Ne','neon',10,8,null,'noble','2,8',8,2,'#9be7e0'],
 ['Na','sodium',11,1,0.93,'metal','2,8,1',1,3,'#b58cff'],
 ['Mg','magnesium',12,2,1.31,'metal','2,8,2',2,3,'#8fd14f'],
 ['Al','aluminium',13,3,1.61,'metal','2,8,3',3,3,'#c0c7d6'],
 ['Si','silicon',14,4,1.90,'metalloid','2,8,4',4,3,'#d9b98c'],
 ['P','phosphorus',15,5,2.19,'nonmetal','2,8,5',5,3,'#ff9f43'],
 ['S','sulfur',16,6,2.58,'nonmetal','2,8,6',6,3,'#ffd93d'],
 ['Cl','chlorine',17,7,3.16,'nonmetal','2,8,7',7,3,'#4cd964'],
 ['Ar','argon',18,8,null,'noble','2,8,8',8,3,'#9be7e0'],
 ['K','potassium',19,1,0.82,'metal','2,8,8,1',1,4,'#a77bff'],
 ['Ca','calcium',20,2,1.00,'metal','2,8,8,2',2,4,'#6fcf97'],
 ['Br','bromine',35,7,2.96,'nonmetal','2,8,18,7',7,4,'#c0564b'],
 ['I','iodine',53,7,2.66,'nonmetal','2,8,18,18,7',7,5,'#a259c4'],
];
export const ELEMENTS = Object.fromEntries(raw.map(([s,name,z,v,en,kind,shells,col,row,color]) =>
  [s,{s,name,z,v,en,kind,shells,col,row,color}]));

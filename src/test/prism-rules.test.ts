import { describe,it,expect } from 'vitest';
import { worldSchema,showcaseProducts,showcaseWorld } from '@/lib/prism';
describe('PRISM world ownership boundaries',()=>{
 it('keeps DominionDev projects inside DominionDev’s world',()=>{expect(showcaseProducts.every(p=>p.world_id===showcaseWorld.id&&p.handle==='dominionthedev')).toBe(true);expect(showcaseProducts.length).toBe(23);});
 it('does not allow another creator to claim the existing DominionDev showcase',()=>{expect(worldSchema.safeParse({handle:'dominionthedev',name:'Other creator',bio:'',accent:'mauve'}).success).toBe(false);});
});

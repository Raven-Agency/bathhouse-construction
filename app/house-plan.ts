/** Shared coordinates for the 3D model and its accessible plan. X advances
 * from the steam room toward the entrance. Z advances toward the front.
 * These are model units, not dimensions for construction. */
export const plan={
 halfDepth:1.65,halfLength:3,steamWall:-.86,washWall:.80,
 hall:{z:.56,width:.90},entry:{x:1.94,width:1.02},deckDoor:{z:.47,width:.91}
} as const;

const turnFps = 12;
const taskPrompts = {
 "plant": "Pick the plant that grows underground and put it into the white basket.",
 "pen": "Put the marker pen into the pen holder.",
 "stack": "Stack the chicken powder jar onto the cacao chocolate cylinder box, standing on it.",
 "cube": "Put the green cube on top of the yellow cube.",
 "waypoint": "Put all the objects in the white basket.",
 "handoff": "Put the yogurt into the white box.",
 "lift": "Lift the basket by the two arms."
};
const turns = {
 "plant": [
  {
   "turn": 15,
   "frame": 0,
   "tool": "move_to",
   "args": "xyz=[0.235,0.023,0.14], gripper=-1",
   "why": "The basket rim is about 0.079 m high, with its center near x = 0.490 m. I’ll approach above the potato with the gripper open."
  },
  {
   "turn": 20,
   "frame": 14,
   "tool": "move_to",
   "args": "xyz=[0.245,0.035,0.035], gripper=-1",
   "why": "The close-up center is near [0.245, 0.035], with the top at 0.050 m. I’ll descend to grasp around its sides."
  },
  {
   "turn": 21,
   "frame": 28,
   "tool": "set_gripper",
   "args": "gripper=1, steps=12",
   "why": "The gripper reached the grasp height. I’ll close around the potato."
  },
  {
   "turn": 23,
   "frame": 42,
   "tool": "move_to",
   "args": "xyz=[0.245,0.035,0.18], gripper=1",
   "why": "The potato appears between the fingers. I’ll lift vertically above the basket rim before moving toward it."
  },
  {
   "turn": 29,
   "frame": 59,
   "tool": "move_to",
   "args": "xyz=[0.225,0.022,0.018], gripper=-1",
   "why": "The planner found no grasp from this view. I’ll retry with a deeper side grasp, centered slightly toward the potato’s rear half."
  },
  {
   "turn": 30,
   "frame": 78,
   "tool": "set_gripper",
   "args": "gripper=1, steps=15",
   "why": "The deeper approach reached its target. I’ll close the fingers around the lower sides."
  },
  {
   "turn": 32,
   "frame": 92,
   "tool": "move_to",
   "args": "xyz=[0.225,0.022,0.1], gripper=1",
   "why": "The fingers now straddle the lower body. I’ll make a short test lift to check whether the grasp holds."
  },
  {
   "turn": 35,
   "frame": 106,
   "tool": "move_to",
   "args": "xyz=[0.49,0.0,0.19], gripper=1",
   "why": "The grasp remains stable at carry height. I’ll move over the basket center."
  },
  {
   "turn": 37,
   "frame": 130,
   "tool": "move_to",
   "args": "xyz=[0.49,0.0,0.08], gripper=1",
   "why": "The wrist view shows the basket rim around the held potato. I’ll lower it gently into the basket."
  },
  {
   "turn": 38,
   "frame": 144,
   "tool": "release",
   "args": "max_steps=20",
   "why": "The lowering motion reached its target while maintaining the grasp. I’ll release the potato into the basket."
  },
  {
   "turn": 40,
   "frame": 158,
   "tool": "move_to",
   "args": "xyz=[0.49,0.0,0.2], gripper=-1",
   "why": "The arm obscures the release area. I’ll lift the open gripper clear so the potato can settle and be inspected."
  }
 ],
 "pen": [
  {
   "turn": 23,
   "frame": 0,
   "tool": "move_to",
   "args": "xyz=[0.31,0.022,0.08], gripper=-1",
   "why": "The planner found no grasp from this view. I’ll try a deeper scripted grasp, first moving above the marker with the fingers open."
  },
  {
   "turn": 24,
   "frame": 16,
   "tool": "move_to",
   "args": "xyz=[0.31,0.022,-0.008], gripper=-1",
   "why": "The gripper is above the updated marker center. I’ll descend below the previous attempts to engage the body."
  },
  {
   "turn": 25,
   "frame": 30,
   "tool": "set_gripper",
   "args": "gripper=1, steps=15",
   "why": "The deeper approach reached its target with a small orientation adjustment. I’ll close around the body."
  },
  {
   "turn": 27,
   "frame": 44,
   "tool": "move_to",
   "args": "xyz=[0.311,0.022,0.1], gripper=1",
   "why": "The gripper is now lower around the marker than in the previous attempt. I’ll make a short test lift."
  },
  {
   "turn": 31,
   "frame": 62,
   "tool": "move_to",
   "args": "xyz=[0.312,-0.185,0.18], gripper=1",
   "why": "The holder remains near (0.312, -0.185). I’ll carry the marker above its opening while keeping the gripper closed."
  },
  {
   "turn": 32,
   "frame": 86,
   "tool": "move_to",
   "args": "xyz=[0.312,-0.185,0.08], gripper=1",
   "why": "The carry motion reached the holder with the grip maintained. I’ll lower the marker toward the opening."
  },
  {
   "turn": 34,
   "frame": 101,
   "tool": "release",
   "args": "max_steps=20",
   "why": "The marker appears aligned over the holder’s opening. I’ll release it into the holder."
  },
  {
   "turn": 41,
   "frame": 115,
   "tool": "move_to",
   "args": "xyz=[0.285,-0.208,0.085], gripper=-1",
   "why": "The marker is tilted near the front of the opening. I’ll regrasp it, then shift it farther toward the holder’s center."
  },
  {
   "turn": 42,
   "frame": 132,
   "tool": "set_gripper",
   "args": "gripper=1, steps=15",
   "why": "The gripper reached the tilted marker. I’ll close to secure it."
  },
  {
   "turn": 44,
   "frame": 146,
   "tool": "move_to",
   "args": "xyz=[0.285,-0.208,0.18], gripper=1",
   "why": "The gripper is positioned around the marker. I’ll lift it clear of the rim."
  },
  {
   "turn": 51,
   "frame": 160,
   "tool": "move_to",
   "args": "xyz=[0.31,-0.17,0.18], gripper=1",
   "why": "The inner surface is closer to y = -0.174, while the previous placement was near y = -0.208. I’ll shift the held marker toward that center."
  },
  {
   "turn": 52,
   "frame": 174,
   "tool": "move_to",
   "args": "xyz=[0.31,-0.17,0.06], gripper=1",
   "why": "The centering shift reached its target. I’ll lower the marker into the opening."
  },
  {
   "turn": 53,
   "frame": 191,
   "tool": "release",
   "args": "max_steps=20",
   "why": "The marker is lowered into the opening. I’ll release it at this more central position."
  },
  {
   "turn": 54,
   "frame": 205,
   "tool": "move_to",
   "args": "xyz=[0.31,-0.17,0.2], gripper=-1",
   "why": "The fingers opened, but the task remains active. I’ll lift the empty gripper away to let the marker settle."
  }
 ],
 "stack": [
  {
   "turn": 8,
   "frame": 0,
   "tool": "move_to",
   "args": "xyz=[0.33,-0.055,0.17], gripper=-1",
   "why": "The box top is around z = 0.064, and the jar cap is around z = 0.098. I’ll approach above the jar with the gripper open."
  },
  {
   "turn": 12,
   "frame": 14,
   "tool": "move_to",
   "args": "xyz=[0.353,-0.05,0.075], gripper=-1",
   "why": "The cap center is near [0.353, -0.050, 0.105]. I’ll descend to grasp the upper body just below the cap."
  },
  {
   "turn": 13,
   "frame": 29,
   "tool": "set_gripper",
   "args": "gripper=1, steps=12",
   "why": "The gripper reached the grasp height. I’ll close around the jar."
  },
  {
   "turn": 15,
   "frame": 43,
   "tool": "move_to",
   "args": "xyz=[0.353,-0.05,0.2], gripper=1",
   "why": "The fingers appear positioned around the jar. I’ll lift vertically while keeping them closed."
  },
  {
   "turn": 17,
   "frame": 60,
   "tool": "move_to",
   "args": "xyz=[0.345,-0.218,0.2], gripper=1",
   "why": "The jar is visibly suspended in the gripper. I’ll carry it above the box, keeping the grasp closed."
  },
  {
   "turn": 18,
   "frame": 81,
   "tool": "move_to",
   "args": "xyz=[0.345,-0.218,0.115], gripper=1",
   "why": "The gripper is above the box. I’ll lower the jar toward the box top, allowing for the portion of the jar below the grasp."
  },
  {
   "turn": 20,
   "frame": 95,
   "tool": "release",
   "args": "max_steps=20",
   "why": "The jar appears centered over the box, with its base near the top surface. I’ll release it to settle onto the box."
  }
 ],
 "cube": [
  {
   "turn": 6,
   "frame": 0,
   "tool": "move_to",
   "args": "xyz=[0.403,-0.09,0.18], gripper=-1",
   "why": "The yellow top is near z = 0.103, and the green base is near z = 0.062. I’ll approach above the stack, then grasp the yellow cube to move it aside."
  },
  {
   "turn": 10,
   "frame": 15,
   "tool": "move_to",
   "args": "xyz=[0.403,-0.09,0.085], gripper=-1",
   "why": "The clear tabletop point is at approximately [0.273, -0.213, -0.005]. I’ll descend to grasp the yellow cube around its sides."
  },
  {
   "turn": 11,
   "frame": 30,
   "tool": "set_gripper",
   "args": "gripper=1, steps=12",
   "why": "The gripper is at grasp height. I’ll close the fingers around the yellow cube."
  },
  {
   "turn": 13,
   "frame": 44,
   "tool": "move_to",
   "args": "xyz=[0.403,-0.09,0.18], gripper=1",
   "why": "The gripper appears centered around the yellow cube. I’ll lift vertically to check that it is secure."
  },
  {
   "turn": 15,
   "frame": 58,
   "tool": "move_to",
   "args": "xyz=[0.273,-0.213,0.18], gripper=1",
   "why": "The yellow cube is lifted and the green cube is exposed. I’ll carry the yellow cube to the clear area."
  },
  {
   "turn": 16,
   "frame": 77,
   "tool": "move_to",
   "args": "xyz=[0.273,-0.213,0.085], gripper=1",
   "why": "The yellow cube is over the clear area. I’ll lower it close to the tabletop before releasing."
  },
  {
   "turn": 17,
   "frame": 91,
   "tool": "release",
   "args": "",
   "why": "The yellow cube is at placement height. I’ll open the gripper to leave it there."
  },
  {
   "turn": 25,
   "frame": 105,
   "tool": "move_to",
   "args": "xyz=[0.403,-0.09,0.16], gripper=-1",
   "why": "The arm still hides the green cube from the global camera. I’ll move toward it at clearance height, using the wrist camera for the final alignment."
  },
  {
   "turn": 30,
   "frame": 124,
   "tool": "move_to",
   "args": "xyz=[0.414,-0.09,0.035], gripper=-1",
   "why": "The green top is near z = 0.048. I’ll descend slightly below that surface so the fingers can grip its sides."
  },
  {
   "turn": 31,
   "frame": 141,
   "tool": "set_gripper",
   "args": "gripper=1, steps=12",
   "why": "The gripper reached the side-grasp height. I’ll close around the green cube."
  },
  {
   "turn": 33,
   "frame": 155,
   "tool": "move_to",
   "args": "xyz=[0.414,-0.09,0.18], gripper=1",
   "why": "The gripper is positioned around the green cube. I’ll lift it vertically and verify that it follows."
  },
  {
   "turn": 38,
   "frame": 174,
   "tool": "move_to",
   "args": "xyz=[0.26,-0.195,0.18], gripper=1",
   "why": "The yellow top is centered near [0.260, -0.195, 0.049]. I’ll carry the green cube above that point."
  },
  {
   "turn": 39,
   "frame": 195,
   "tool": "move_to",
   "args": "xyz=[0.26,-0.195,0.09], gripper=1",
   "why": "The green cube is above the yellow destination. I’ll lower it until its base is just above the yellow top."
  },
  {
   "turn": 40,
   "frame": 209,
   "tool": "release",
   "args": "",
   "why": "The green cube is at placement height. I’ll release it onto the yellow cube."
  }
 ],
 "waypoint": [
  {
   "turn": 8,
   "frame": 0,
   "tool": "move_to",
   "args": "xyz=[0.26,-0.1,0.15], gripper=-1",
   "why": "All targets and the basket are localized. I’ll approach the green block from above, keeping the gripper open."
  },
  {
   "turn": 11,
   "frame": 20,
   "tool": "move_to",
   "args": "xyz=[0.274,-0.097,0.035], gripper=-1",
   "why": "The wrist confirms the block’s position. I’ll lower the gripper around its sides."
  },
  {
   "turn": 12,
   "frame": 38,
   "tool": "set_gripper",
   "args": "gripper=1, steps=10",
   "why": "The gripper reached the grasp height. I’ll close on the block."
  },
  {
   "turn": 14,
   "frame": 52,
   "tool": "move_to",
   "args": "xyz=[0.274,-0.097,0.18], gripper=1",
   "why": "The fingers appear positioned around the block. I’ll lift vertically to test the hold."
  },
  {
   "turn": 17,
   "frame": 73,
   "tool": "move_to",
   "args": "xyz=[0.43,-0.085,0.18], gripper=1",
   "why": "The direct carry was rejected as unreachable. I’ll use an intermediate waypoint to keep the horizontal move within the allowed range."
  },
  {
   "turn": 21,
   "frame": 93,
   "tool": "move_pose",
   "args": "xyz=[0.55,-0.076,0.18], target_pitch=0.0, target_yaw=0.0, gripper=1",
   "why": "The block is above the basket’s near edge, and the wrist is tilted forward. I’ll try a straighter wrist pose while moving toward the basket center."
  },
  {
   "turn": 22,
   "frame": 115,
   "tool": "move_to",
   "args": "xyz=[0.55,-0.076,0.08], gripper=1",
   "why": "The new pose reached the basket center while maintaining the grip. I’ll lower the block toward the opening."
  },
  {
   "turn": 23,
   "frame": 131,
   "tool": "release",
   "args": "",
   "why": "The block is lowered over the basket interior. I’ll release it."
  },
  {
   "turn": 29,
   "frame": 145,
   "tool": "move_to",
   "args": "xyz=[0.379,-0.167,0.15], gripper=-1",
   "why": "The gripper is clear. I’ll move above the switch using a short waypoint."
  },
  {
   "turn": 32,
   "frame": 169,
   "tool": "move_to",
   "args": "xyz=[0.398,-0.172,0.028], gripper=-1",
   "why": "The switch center is slightly offset from the initial sample. I’ll descend to grasp its sides."
  },
  {
   "turn": 33,
   "frame": 186,
   "tool": "set_gripper",
   "args": "gripper=1, steps=10",
   "why": "The gripper is at the switch’s grasp height. I’ll close the fingers."
  },
  {
   "turn": 35,
   "frame": 200,
   "tool": "move_to",
   "args": "xyz=[0.398,-0.172,0.18], gripper=1",
   "why": "The gripper is positioned around the switch. I’ll lift it clear of the table."
  },
  {
   "turn": 38,
   "frame": 219,
   "tool": "move_to",
   "args": "xyz=[0.55,-0.03,0.18], gripper=1",
   "why": "The first carry waypoint was reached. I’ll position the switch over the basket, away from the green block."
  },
  {
   "turn": 40,
   "frame": 236,
   "tool": "release",
   "args": "",
   "why": "The switch is lowered over the basket interior. I’ll release it."
  },
  {
   "turn": 45,
   "frame": 250,
   "tool": "move_to",
   "args": "xyz=[0.322,-0.26,0.15], gripper=-1",
   "why": "The gripper is clear. I’ll approach the can from above."
  },
  {
   "turn": 48,
   "frame": 274,
   "tool": "move_to",
   "args": "xyz=[0.335,-0.265,0.045], gripper=-1",
   "why": "The can center is confirmed. I’ll lower the gripper around its upper sides."
  },
  {
   "turn": 49,
   "frame": 288,
   "tool": "set_gripper",
   "args": "gripper=1, steps=10",
   "why": "The gripper reached the can’s grasp height. I’ll close the fingers."
  },
  {
   "turn": 51,
   "frame": 302,
   "tool": "move_to",
   "args": "xyz=[0.335,-0.265,0.18], gripper=1",
   "why": "The gripper is around the can. I’ll lift it vertically."
  },
  {
   "turn": 54,
   "frame": 319,
   "tool": "move_to",
   "args": "xyz=[0.55,0.02,0.18], gripper=1",
   "why": "The can is partway to the basket. I’ll place it over the open side, away from the block and switch."
  },
  {
   "turn": 56,
   "frame": 341,
   "tool": "release",
   "args": "",
   "why": "The can is lowered over the basket interior. I’ll release it."
  },
  {
   "turn": 73,
   "frame": 355,
   "tool": "move_to",
   "args": "xyz=[0.431,0.024,0.149], gripper=-1",
   "why": "The planner places the grasp farther forward than my previous attempt. I’ll move to its pregrasp point."
  },
  {
   "turn": 74,
   "frame": 369,
   "tool": "move_to",
   "args": "xyz=[0.431,0.024,0.069], gripper=-1",
   "why": "The pregrasp point was reached. I’ll descend to the planned grasp position."
  },
  {
   "turn": 75,
   "frame": 383,
   "tool": "set_gripper",
   "args": "gripper=1, steps=10",
   "why": "The gripper is at the planned grasp point. I’ll close on the bottle."
  },
  {
   "turn": 77,
   "frame": 397,
   "tool": "move_to",
   "args": "xyz=[0.431,0.024,0.18], gripper=1",
   "why": "The fingers appear to surround the bottle. I’ll lift it vertically."
  },
  {
   "turn": 79,
   "frame": 414,
   "tool": "move_to",
   "args": "xyz=[0.55,0.02,0.18], gripper=1",
   "why": "The bottle is lifted. I’ll carry it over the basket, near the can but clear of the block."
  },
  {
   "turn": 81,
   "frame": 435,
   "tool": "release",
   "args": "max_steps=30",
   "why": "The bottle landed upright in the basket, but the task has not terminated. I’ll open the gripper and allow the objects to settle."
  },
  {
   "turn": 85,
   "frame": 449,
   "tool": "move_to",
   "args": "xyz=[0.599,0.027,0.085], gripper=-1",
   "why": "The bottle is near the rim, while the basket floor is farther toward negative y. I’ll regrasp the bottle at its upper body."
  },
  {
   "turn": 86,
   "frame": 465,
   "tool": "set_gripper",
   "args": "gripper=1, steps=10",
   "why": "The gripper reached the bottle’s upper body. I’ll close to secure it."
  },
  {
   "turn": 91,
   "frame": 479,
   "tool": "release",
   "args": "",
   "why": "The arm cannot lift while holding the current pose. I’ll open the fingers in place to release any contact before retracting."
  }
 ],
 "handoff": [
  {
   "turn": 7,
   "frame": 0,
   "tool": "move_to",
   "args": "arm=\"left\", xyz=[0.436,-0.033,0.16], gripper=-1",
   "why": "The can is near (0.436, -0.033), and the box interior is near (0.466, -0.614). I’ll approach above the can with the gripper open."
  },
  {
   "turn": 11,
   "frame": 34,
   "tool": "move_to",
   "args": "arm=\"left\", xyz=[0.46,-0.03,0.055], gripper=-1",
   "why": "The lid is at about z = 0.078. I’ll descend to z = 0.055 so the fingers can grip the can’s sides."
  },
  {
   "turn": 12,
   "frame": 56,
   "tool": "set_gripper",
   "args": "arm=\"left\", gripper=1, steps=12",
   "why": "The gripper reached the grasp height. I’ll close around the can."
  },
  {
   "turn": 14,
   "frame": 73,
   "tool": "move_to",
   "args": "arm=\"left\", xyz=[0.46,-0.03,0.18], gripper=1",
   "why": "The can appears between the fingers. I’ll lift vertically to verify that it is held securely."
  },
  {
   "turn": 19,
   "frame": 99,
   "tool": "move_to",
   "args": "arm=\"left\", xyz=[0.468,-0.608,0.18], gripper=1",
   "why": "The box rim is about 0.021 high, with open space near (0.468, -0.608). I’ll carry the can above that point while keeping it raised.",
   "result": "outside_workspace"
  },
  {
   "turn": 20,
   "frame": 113,
   "tool": "move_to",
   "args": "arm=\"left\", xyz=[0.46,-0.28,0.18], gripper=1",
   "why": "The left arm cannot reach the box. I’ll hand the can to the right arm, which has access to that side of the table."
  },
  {
   "turn": 22,
   "frame": 156,
   "tool": "move_to",
   "args": "arm=\"left\", xyz=[0.46,-0.28,0.055], gripper=1",
   "why": "The left arm is blocked before the transfer point. I’ll lower the can onto the table within its reach, then use the right arm to finish the placement."
  },
  {
   "turn": 23,
   "frame": 182,
   "tool": "release",
   "args": "arm=\"left\"",
   "why": "The can is at table height. I’ll release it so the right arm can pick it up."
  },
  {
   "turn": 26,
   "frame": 200,
   "tool": "move_to",
   "args": "arm=\"left\", xyz=[0.46,-0.28,0.18], gripper=-1",
   "why": "The can is near (0.437, -0.276). I’ll raise the left gripper to clear it before moving toward the right arm."
  },
  {
   "turn": 27,
   "frame": 225,
   "tool": "move_to",
   "args": "arm=\"right\", xyz=[0.45,-0.276,0.16], gripper=-1",
   "why": "The left gripper is clear. I’ll position the right gripper above the can.",
   "result": "near_other_arm"
  },
  {
   "turn": 28,
   "frame": 236,
   "tool": "move_to",
   "args": "arm=\"left\", xyz=[0.2,-0.28,0.18], gripper=-1",
   "why": "The right arm’s approach is blocked by the left arm. I’ll withdraw the left arm toward the front of the table to create clearance."
  },
  {
   "turn": 29,
   "frame": 280,
   "tool": "move_to",
   "args": "arm=\"right\", xyz=[0.45,-0.276,0.16], gripper=-1",
   "why": "The left arm has withdrawn. I’ll retry the right arm’s approach to the can."
  },
  {
   "turn": 32,
   "frame": 333,
   "tool": "move_to",
   "args": "arm=\"right\", xyz=[0.456,-0.265,0.055], gripper=-1",
   "why": "The lid is at z = 0.079. I’ll descend to the same side-grasp height used successfully before."
  },
  {
   "turn": 33,
   "frame": 361,
   "tool": "set_gripper",
   "args": "arm=\"right\", gripper=1, steps=12",
   "why": "The right gripper reached the can. I’ll close the fingers around it."
  },
  {
   "turn": 35,
   "frame": 379,
   "tool": "move_to",
   "args": "arm=\"right\", xyz=[0.456,-0.265,0.18], gripper=1",
   "why": "The can appears held between the right fingers. I’ll lift it vertically to verify the grasp."
  },
  {
   "turn": 37,
   "frame": 411,
   "tool": "move_to",
   "args": "arm=\"right\", xyz=[0.468,-0.608,0.18], gripper=1",
   "why": "The can is securely lifted. I’ll carry it above the box with the right gripper."
  },
  {
   "turn": 38,
   "frame": 460,
   "tool": "move_to",
   "args": "arm=\"right\", xyz=[0.468,-0.608,0.085], gripper=1",
   "why": "The can is above the box. I’ll lower it to z = 0.085, just above the rim, before releasing."
  },
  {
   "turn": 40,
   "frame": 485,
   "tool": "release",
   "args": "arm=\"right\"",
   "why": "The can is aligned over the box opening. I’ll release it into the box."
  }
 ],
 "lift": [
  {
   "turn": 9,
   "frame": 0,
   "tool": "move_to",
   "args": "arm=\"left\", xyz=[0.37,-0.11,0.18], gripper=-1",
   "why": "The basket spans roughly y = -0.411 to -0.116, with its rim near z = 0.083. I’ll position the open grippers above both side rims for a coordinated lift."
  },
  {
   "turn": 10,
   "frame": 30,
   "tool": "move_to",
   "args": "arm=\"right\", xyz=[0.37,-0.41,0.18], gripper=-1",
   "why": "The left gripper reached its pre-grasp position. I’ll now align the right gripper above the opposite rim."
  },
  {
   "turn": 12,
   "frame": 64,
   "tool": "move_to",
   "args": "arm=\"left\", xyz=[0.37,-0.11,0.065], gripper=-1",
   "why": "The wrist view shows the rim beside the open fingers. I’ll lower the left gripper to pinch the rim, keeping the right gripper clear."
  },
  {
   "turn": 13,
   "frame": 88,
   "tool": "set_gripper",
   "args": "arm=\"left\", gripper=1, steps=15",
   "why": "The left gripper reached rim height. I’ll close it to secure the basket’s left edge."
  },
  {
   "turn": 15,
   "tool": "move_to",
   "args": "arm=\"left\", xyz=[0.37,-0.125,0.075], gripper=-1",
   "why": "The closed fingers appear just outside the rim rather than gripping it. I’ll reopen and shift slightly inward to place the rim between the jaws.",
   "frame": 106
  },
  {
   "turn": 17,
   "frame": 140,
   "tool": "move_to",
   "args": "arm=\"left\", xyz=[0.37,-0.125,0.16], gripper=1",
   "why": "The second closure also reached a small gap. I’ll make a short test lift to determine whether the basket follows the gripper."
  },
  {
   "turn": 23,
   "frame": 178,
   "tool": "move_to",
   "args": "arm=\"left\", xyz=[0.415,-0.128,0.102], gripper=-1",
   "why": "The planner proposes a lower grasp farther along the basket’s length. I’ll open and move to its pre-grasp point."
  },
  {
   "turn": 24,
   "frame": 198,
   "tool": "move_to",
   "args": "arm=\"left\", xyz=[0.415,-0.128,0.022], gripper=-1",
   "why": "The pre-grasp point was reached. I’ll descend to the planner’s rim grasp position."
  },
  {
   "turn": 25,
   "frame": 217,
   "tool": "set_gripper",
   "args": "arm=\"left\", gripper=1, steps=15",
   "why": "The gripper is at the planned grasp height. I’ll close around the rim."
  },
  {
   "turn": 27,
   "frame": 232,
   "tool": "move_to",
   "args": "arm=\"left\", xyz=[0.415,-0.128,0.18], gripper=1",
   "why": "The fingers appear to straddle the near-left rim. I’ll test a vertical lift while maintaining the grip."
  },
  {
   "turn": 32,
   "frame": 268,
   "tool": "move_to",
   "args": "arm=\"right\", xyz=[0.319,-0.377,0.18], gripper=-1",
   "why": "The right rim is near [0.319, -0.377, 0.072]. I’ll move the right gripper above it while the left arm holds the basket."
  },
  {
   "turn": 33,
   "frame": 288,
   "tool": "move_to",
   "args": "arm=\"right\", xyz=[0.319,-0.377,0.022], gripper=-1",
   "why": "The right gripper is above the rim. I’ll descend to the same grasp height that worked on the left side."
  },
  {
   "turn": 34,
   "frame": 317,
   "tool": "set_gripper",
   "args": "arm=\"right\", gripper=1, steps=15",
   "why": "The right gripper reached the rim grasp height. I’ll close to support the basket’s opposite edge."
  },
  {
   "turn": 36,
   "frame": 332,
   "tool": "move_to",
   "args": "arm=\"left\", xyz=[0.415,-0.128,0.25], gripper=1",
   "why": "Both rims appear engaged by the grippers. I’ll lift vertically with both jaws closed to raise the basket together."
  },
  {
   "turn": 37,
   "frame": 355,
   "tool": "move_to",
   "args": "arm=\"right\", xyz=[0.319,-0.376,0.25], gripper=1",
   "why": "The left arm lifted, but its finger gap narrowed and the task remains open. I’ll raise the right arm as well to test whether the basket is supported by both."
  }
 ]
};

# Direct physical contact

Define a single pure world-space path for the moving object. Give the left and right grips distinct offsets from its centre. Reuse that path in the reach cues, drawing and evidence. The [handoff](../examples/object-handoff/scene.js) shows the complete method. At frame 22 the receiver has full weight. Both grips hold through frame 36. The giver then lets go. The camera cuts inside the shared interval.

Use paint({f,actors,layout}) to draw the object and return {props:[{id,position,grips}]}. Each grips key is the actor ID. Provide side and offset only during full contact. For a rotating handle transform each offset into world space every frame. Inspect hand contact, sleeve clearance and table edges. A small solver error cannot prove visual separation. For rigid limbs, establish the reach with actor placement and shoulder angle before animating contact.

Check approach, first touch, maximum extension, release and consequence from both angles. Measure tip-to-grip distance within 0.012 m. Keep one owner across a transfer. For an unsupported object switch to a gravity path evaluated from the release point and velocity. For doors or drawers follow the moving mesh transform rather than its original static socket.

# Make weather support the action

Select rainy-night and begin with rain 0.6 and fog 0.035 on the Selwick street scale. Aim a warm light at the entrance. Use wet to control highlights. Judge the silhouette against the wall and the rain against the coat. Look at the [fog comparison](visual-library.md) before increasing density. Reduce streaks near small clues and during dialogue close-ups.

For sparks call particles inside paint with a fixed seed, first frame, count, life and an XYZ origin. For a trail pass a function of the particle birth frame. A burst needs one emission frame. Use lift, speed, gravity and wind in metre and second units. Keep the material palette stable. Start with 24 particles and check an encoded sample before adding more. Particles have depth testing and ballistic motion without collision response.

Use flash(f,start,duration,peak) to drive exposure at the contact frame. Keep the strongest pulse short and inspect skin highlights. Bloom and depth blur share an optional pass. The [camera study](../../../../character-engine/roblox/camera-study/scene.js) ties the same function to motion, gaze and sparks. Use the shared weather overlay only if the story needs screen-space glass or steam and allow for the loss of shot reuse.

export async function settle() {
    await nextFrame();
    for (const animation of document.getAnimations()) {
        if (animation.effect?.getComputedTiming().iterations !== Infinity) {
            animation.finish();
        }
    }
    await nextFrame();
    await document.fonts.ready;
}
function nextFrame() {
    return new Promise((resolve) => requestAnimationFrame(resolve));
}

import "./styles/chispa.css";

export { TrashBin, type TrashBinProps, type TrashFile } from "./components/trash-bin/TrashBin";
export { BalloonUpload, type BalloonUploadProps } from "./components/balloon-upload/BalloonUpload";
export { LedOtp, type LedOtpProps } from "./components/led-otp/LedOtp";
export { TerminalVerify, type TerminalVerifyProps } from "./components/terminal-verify/TerminalVerify";
export { IridescentUpload, type IridescentUploadProps } from "./components/iridescent-upload/IridescentUpload";
export { ParticleCode, type ParticleCodeProps } from "./components/particle-code/ParticleCode";

export { setSoundEnabled, isSoundEnabled, onSoundChange, sfx, type SfxName } from "./lib/sound";
export { burst, type BurstOptions } from "./lib/burst";
export { createParticles, type ParticlesApi } from "./lib/particles";
export type { ChispaBaseProps, Skin } from "./lib/utils";

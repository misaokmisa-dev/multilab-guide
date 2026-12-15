"""NVIDIAの1台目の総VRAM使用量をローカルで計測。Python 3、nvidia-smiが必要です。"""
import json
import shutil
import subprocess
import time
from pathlib import Path


def main():
    tool = shutil.which("nvidia-smi")
    if not tool:
        raise SystemExit("nvidia-smi が見つかりません。NVIDIAドライバーの状態を確認してください。")
    print("これから120秒間、1台目のGPU全体を計測します。生成を開始してください。途中終了は Ctrl+C。")
    peak = samples = 0
    until = time.monotonic() + 120
    try:
        while time.monotonic() < until:
            row = subprocess.check_output(
                [tool, "-i", "0", "--query-gpu=memory.total,memory.used", "--format=csv,noheader,nounits"],
                text=True, timeout=10
            )
            total, used = map(int, row.strip().split(","))
            peak = max(peak, used)
            samples += 1
            print(f"{samples} 回目　{used} / {total} MiB　最大 {peak} MiB", end="\r")
            time.sleep(1)
    except KeyboardInterrupt:
        pass
    except (ValueError, OSError, subprocess.SubprocessError) as exc:
        raise SystemExit("VRAMを取得できません。GPUの状態を確認してください。") from exc
    if samples:
        out = Path(time.strftime("gpu-%Y%m%d-%H%M%S.json"))
        with out.open("x", encoding="utf8") as dest:
            json.dump(dict(totalMiB=total, peakMiB=peak, samples=samples), dest)
        print(f"\n保存しました　{out}")


if __name__ == "__main__":
    main()

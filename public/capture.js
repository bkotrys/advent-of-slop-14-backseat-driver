// Batch mono samples in the audio thread. No microphone audio goes to the output.
class Capture extends AudioWorkletProcessor {
  data = new Float32Array(2048);
  size = 0;
  process(inputs) {
    const samples = inputs[0][0];
    if (samples) {
      for (const sample of samples) {
        this.data[this.size++] = sample;
        if (this.size === this.data.length) {
          this.port.postMessage(this.data);
          this.size = 0;
        }
      }
    }
    return true;
  }
}
registerProcessor('capture', Capture);

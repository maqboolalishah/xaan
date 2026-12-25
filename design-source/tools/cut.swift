import Vision
import CoreImage
import Foundation
let a = CommandLine.arguments
let ctx = CIContext()
for f in a.dropFirst(2) {
  let u = URL(fileURLWithPath: f)
  guard let img = CIImage(contentsOf: u) else { continue }
  let h = VNImageRequestHandler(ciImage: img)
  let r = VNGenerateForegroundInstanceMaskRequest()
  do {
    try h.perform([r])
    guard let o = r.results?.first else { print("none", f); continue }
    let b = try o.generateMaskedImage(ofInstances: o.allInstances, from: h, croppedToInstancesExtent: true)
    let out = URL(fileURLWithPath: a[1]).appendingPathComponent(u.deletingPathExtension().lastPathComponent + ".png")
    try ctx.writePNGRepresentation(of: CIImage(cvPixelBuffer: b), to: out, format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
    print(u.lastPathComponent, o.allInstances.count, CVPixelBufferGetWidth(b), CVPixelBufferGetHeight(b))
  } catch { print("err", f, error) }
}

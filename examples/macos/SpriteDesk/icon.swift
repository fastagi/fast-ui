import AppKit
let file = CommandLine.arguments[1]
let dir = CommandLine.arguments[2]
let image = NSImage(contentsOfFile:file)!
for base in [16,32,128,256,512] {
    for scale in [1,2] {
        let n = base * scale
        let rep = NSBitmapImageRep(bitmapDataPlanes:nil,pixelsWide:n,pixelsHigh:n,bitsPerSample:8,samplesPerPixel:4,hasAlpha:true,isPlanar:false,colorSpaceName:.deviceRGB,bytesPerRow:0,bitsPerPixel:0)!
        let context = NSGraphicsContext(bitmapImageRep:rep)!
        NSGraphicsContext.saveGraphicsState()
        NSGraphicsContext.current = context
        context.cgContext.scaleBy(x:CGFloat(n)/1024,y:CGFloat(n)/1024)
        let plate = NSBezierPath(roundedRect:NSRect(x:78,y:78,width:868,height:868),xRadius:192,yRadius:192)
        NSGradient(starting:.white,ending:NSColor(red:0.80,green:0.90,blue:1,alpha:1))!.draw(in:plate,angle:-75)
        image.draw(in:NSRect(x:161,y:161,width:702,height:702))
        NSGraphicsContext.restoreGraphicsState()
        let name = "icon_\(base)x\(base)" + (scale == 2 ? "@2x" : "") + ".png"
        try rep.representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:dir+"/"+name))
    }
}

```

BenchmarkDotNet v0.15.8, Windows 11 (10.0.26200.7171/25H2/2025Update/HudsonValley2)
AMD Ryzen 5 4600H with Radeon Graphics 3.00GHz, 1 CPU, 12 logical and 6 physical cores
.NET SDK 10.0.100
  [Host]     : .NET 10.0.0 (10.0.0, 10.0.25.52411), X64 RyuJIT x86-64-v3
  DefaultJob : .NET 10.0.0 (10.0.0, 10.0.25.52411), X64 RyuJIT x86-64-v3


```
| Method                       | Mean        | Error     | StdDev    | Ratio | RatioSD |
|----------------------------- |------------:|----------:|----------:|------:|--------:|
| DirectNonVirtualCall         |    261.1 ns |   2.73 ns |   2.42 ns |  1.00 |    0.01 |
| VirtualCall_PredictableType  |    261.0 ns |   3.33 ns |   2.95 ns |  1.00 |    0.01 |
| VirtualCall_SealedOverride   |    260.6 ns |   1.38 ns |   1.15 ns |  1.00 |    0.01 |
| VirtualCall_RandomTypes      | 15,052.7 ns | 291.22 ns | 574.83 ns | 57.66 |    2.24 |
| VirtualCall_ReflectionCreate | 22,866.0 ns | 449.05 ns | 843.42 ns | 87.59 |    3.29 |

using System;
using BenchmarkDotNet.Attributes;
using BenchmarkDotNet.Running;


public class VTableBenchmarks
{
private readonly Animal predictable = new Dog();
private readonly Animal sealedDog = new SealedDog();
private readonly Random rng = new Random(42);


[Benchmark(Baseline = true)]
public void DirectNonVirtualCall()
{
// non-polymorphic call (call site knows exact type)
var d = (Dog)predictable; // cast known at compile time here
for (int i = 0; i < 1000; i++) d.MakeSound();
}


[Benchmark]
public void VirtualCall_PredictableType()
{
// JIT can devirtualize this if it sees it's always Dog
Animal a = predictable;
for (int i = 0; i < 1000; i++) a.MakeSound();
}


[Benchmark]
public void VirtualCall_SealedOverride()
{
// Sealed class often allows aggressive optimization
Animal a = sealedDog;
for (int i = 0; i < 1000; i++) a.MakeSound();
}


[Benchmark]
public void VirtualCall_RandomTypes()
{
// This defeats devirtualization: type changes per iteration
for (int i = 0; i < 1000; i++)
{
Animal a = (rng.Next(2) == 0) ? new Dog() : new Cat();
a.MakeSound();
}
}


[Benchmark]
public void VirtualCall_ReflectionCreate()
{
// Using reflection (Activator.CreateInstance) defeats many optimizations
var types = new[] { typeof(Dog), typeof(Cat) };
for (int i = 0; i < 1000; i++)
{
var t = types[rng.Next(types.Length)];
Animal a = (Animal)Activator.CreateInstance(t)!;
a.MakeSound();
}
}
}
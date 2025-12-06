public abstract class Animal
{
public abstract void MakeSound();
}


public class Dog : Animal
{
public override void MakeSound() { /* simple work */ _ = 1 + 1; }
}


public class Cat : Animal
{
public override void MakeSound() { /* simple work */ _ = 1 + 2; }
}


public sealed class SealedDog : Animal
{
public sealed override void MakeSound() { _ = 1 + 1; }
}
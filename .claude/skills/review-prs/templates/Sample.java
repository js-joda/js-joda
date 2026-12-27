import java.time.*;
import java.util.function.Supplier;

class Sample {
  static void show(String label, Supplier<Object> fn) {
    String result;
    try { result = String.valueOf(fn.get()); }
    catch (RuntimeException e) { result = e.getClass().getSimpleName() + ": " + e.getMessage(); }
    System.out.println(label + " => " + result);
  }

  public static void main(String[] args) {
    show("Duration.ofMillis(500).multipliedBy(20000000)", () -> Duration.ofMillis(500).multipliedBy(20000000));
  }
}

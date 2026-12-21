import { withJavaHarness } from './javaExercise.js';

export function stableSortSource(method, methods) {
  const harness = `
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int count = scanner.nextInt();
        for (int i = 0; i < count; i++) {
            int n = scanner.nextInt();
            int[] values = new int[n];
            int[] ids = new int[n];
            for (int j = 0; j < n; j++) {
                values[j] = scanner.nextInt();
                ids[j] = j;
            }
            ${method}(values, ids);
            if (n == 0) {
                System.out.println("EMPTY");
            } else {
                String row = "";
                for (int j = 0; j < n; j++) row += values[j] + ":" + ids[j] + " ";
                System.out.println(row.trim());
            }
        }
    }
}
`;
  return withJavaHarness(methods, harness);
}

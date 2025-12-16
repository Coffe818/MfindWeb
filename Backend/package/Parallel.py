from multiprocessing import Pool, cpu_count

class Parallel:
    def __init__(self, num_processes=None):
        """
        Initializes the Parallel class with the specified number of processes.
        :param num_processes: Number of processes to use. If None, uses the number of available CPUs.
        """
        self.num_processes = num_processes or cpu_count()
        print(f"Using {self.num_processes} processes")

    def generate_tasks(self, motifs, sequences):
        """
        Generates tasks for each unique motif in the sequences.
        :param motifs: List of motifs to search for.
        :param sequences: List of DNA sequences.
        :return: List of tasks to execute.
        """
        with Pool(processes=self.num_processes) as pool:
            tasks = pool.map(
                self.generate_task_worker,
                [
                    (motif, seq, name)
                    for motif in motifs
                    for name, seq in sequences
                ],
            )
        return tasks

    def generate_task_worker(self, args):
        """
        Helper function to generate a task.
        :param args: Tuple containing the motif, sequence, and sequence name.
        :return: Tuple with the motif, sequence, and sequence name.
        """
        motif, seq, name = args
        return (motif, seq, name)

    def execute(self, tasks):
        """
        Executes tasks in parallel.
        :param tasks: List of tasks to execute.
        :return: List of results.
        """
        with Pool(processes=self.num_processes) as pool:
            results = pool.starmap(self.execute_worker, tasks)
        print("Execution completed")
        return results

    def execute_worker(self, problem, seq, name):
        """
        Helper function to execute a task.
        :param problem: Motif to search for.
        :param seq: Sequence to search in.
        :param name: Sequence name.
        :return: Dictionary with the motif, hit count, and positions.
        """
        positions = []
        cnt = 0
        while problem in seq:
            index = seq.find(problem)
            seq = seq[index + 1 :]
            cnt += 1
            if not positions:
                positions.append(index + 1)
            else:
                positions.append(index + 1 + positions[-1])

        max_pos = self.calculate_largest_position(positions)
        return {
            "sproblem": problem,
            "sequence_number": name,
            "hits": cnt,
            "positions": positions,
            "largest_position": max_pos,
        }

    def calculate_largest_position(self, positions):
        """
        Calculates the largest position based on the longest consecutive sequence.
        :param positions: List of positions.
        :return: The starting position of the longest consecutive sequence.
        """
        if not positions:
            return 0
        max_consecutive = 1
        max_pos = positions[0]
        current_consecutive = 1

        for i in range(1, len(positions)):
            if positions[i] == positions[i - 1] + 1:
                current_consecutive += 1
            else:
                current_consecutive = 1

            if current_consecutive > max_consecutive:
                max_consecutive = current_consecutive
                max_pos = positions[i - current_consecutive + 1]

        return max_pos